use crate::error::NodeError;
use rppal::i2c::I2c;

/// All calibration trim values from the BME280 datasheet.
struct CalibData {
    dig_t1: u16,
    dig_t2: i16,
    dig_t3: i16,
    dig_h1: u8,
    dig_h2: i16,
    dig_h3: u8,
    dig_h4: i16,
    dig_h5: i16,
    dig_h6: i8,
}

pub struct Bme280 {
    i2c: I2c,
    addr: u16,
    calib: CalibData,
}

const REG_CALIB00: u8 = 0x88;
const REG_CALIB26: u8 = 0xE1;
const REG_CTRL_HUM: u8 = 0xF2;
const REG_CTRL_MEAS: u8 = 0xF4;
const REG_DATA: u8 = 0xF7;

impl Bme280 {
    /// Open the I2C bus and read calibration data.
    pub fn init(bus: u8, address: u16) -> Result<Self, NodeError> {
        let mut i2c = I2c::with_bus(bus)?;
        i2c.set_slave_address(address)?;

        let mut tp = [0u8; 24];
        i2c.block_read(REG_CALIB00, &mut tp)?;

        let mut h = [0u8; 7];
        i2c.block_read(REG_CALIB26, &mut h)?;

        let calib = CalibData {
            dig_t1: u16::from_le_bytes([tp[0], tp[1]]),
            dig_t2: i16::from_le_bytes([tp[2], tp[3]]),
            dig_t3: i16::from_le_bytes([tp[4], tp[5]]),

            dig_h1: 0,
            dig_h2: i16::from_le_bytes([h[0], h[1]]),
            dig_h3: h[2],
            dig_h4: ((h[3] as i16) << 4) | ((h[4] as i16) & 0x0F),
            dig_h5: ((h[5] as i16) << 4) | ((h[4] as i16) >> 4),
            dig_h6: h[6] as i8,
        };

        let mut h1 = [0u8; 1];
        i2c.block_read(0xA1, &mut h1)?;

        let calib = CalibData {
            dig_h1: h1[0],
            ..calib
        };

        Ok(Self {
            i2c,
            addr: address,
            calib,
        })
    }

    /// Trigger a forced-mode measurement and return (temperature_c, humidity_pct).
    pub fn read(&mut self) -> Result<(f32, f32), NodeError> {
        self.i2c.smbus_write_byte(REG_CTRL_HUM, 0x01)?;

        self.i2c.smbus_write_byte(REG_CTRL_MEAS, 0x21)?;

        std::thread::sleep(std::time::Duration::from_millis(10));

        let mut data = [0u8; 6];
        self.i2c.block_read(REG_DATA, &mut data)?;

        let mut hraw = [0u8; 2];
        self.i2c.block_read(0xFD, &mut hraw)?;

        let adc_t = ((data[3] as i32) << 12) | ((data[4] as i32) << 4) | ((data[5] as i32) >> 4);

        let adc_h = ((hraw[0] as i32) << 8) | (hraw[1] as i32);

        let (temp_c, t_fine) = self.compensate_temperature(adc_t);
        let humidity_pct = self.compensate_humidity(adc_h, t_fine);

        Ok((temp_c, humidity_pct))
    }

    /// BME280 datasheet 4.2.3 — compensation formula for temperature.
    /// Returns (°C, t_fine) where t_fine is needed for humidity compensation.
    fn compensate_temperature(&self, adc_t: i32) -> (f32, i32) {
        let c = &self.calib;

        let var1 = ((adc_t >> 3) - ((c.dig_t1 as i32) << 1)) * (c.dig_t2 as i32) >> 11;

        let var2_a = (adc_t >> 4) - (c.dig_t1 as i32);
        let var2 = (var2_a * var2_a >> 12) * (c.dig_t3 as i32) >> 14;

        let t_fine = var1 + var2;
        let temp = ((t_fine * 5 + 128) >> 8) as f32 / 100.0;

        (temp, t_fine)
    }

    /// BME280 datasheet 4.2.3 — compensation formula for humidity.
    fn compensate_humidity(&self, adc_h: i32, t_fine: i32) -> f32 {
        let c = &self.calib;

        let x = t_fine - 76800_i32;

        let x = (adc_h << 14) - ((c.dig_h4 as i32) << 20) - ((c.dig_h5 as i32) * x);

        let x = (x + 16384) >> 15;

        let y = ((x * ((x * (c.dig_h6 as i32)) >> 10) * ((x * (c.dig_h3 as i32)) >> 11) + 32768)
            >> 10)
            + 2097152;

        let y = (y * (c.dig_h2 as i32) + 8192) >> 14;

        let y = y - (((y >> 15) * (y >> 15)) >> 7) * (c.dig_h1 as i32);

        let y = y.clamp(0, 419430400);

        (y >> 12) as f32 / 1024.0
    }
}
