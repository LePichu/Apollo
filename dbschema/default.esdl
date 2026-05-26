module default {

  type StaffMember {
    required name: str;
    required username: str { constraint exclusive; };
    required password_hash: str;
    required role: Role;
  }

  scalar type Role extending enum<Doctor, Nurse, Admin, Pharmacist>;

  type Patient {
    required name: str;
    required dob: cal::local_date;
    required room: str;
    required admitted_at: datetime { default := datetime_current(); };
    multi notes: ConsultationNote;
    multi medications: Medication;
  }

  type ConsultationNote {
    required created_at: datetime { default := datetime_current(); };
    required draft: str;
    raw_transcript: str;
    verified_at: datetime;
    verified_by: StaffMember;
  }

  type Medication {
    required name: str;
    required dose: str;
    required frequency: str;
    required prescribed_by: StaffMember;
  }

  type TelemetryReading {
    required node_id: str;
    required ts: datetime;
    required temperature_c: float32;
    required humidity_pct: float32;
  }

  type SensorNode {
    required node_id: str { constraint exclusive; };
    required room: str;
    required firmware_version: str;
    last_seen: datetime;
    is_online: bool { default := false; };
  }

  type InventoryItem {
    required name: str;
    required category: str;
    required quantity: int32;
    required unit: str;
    required location: str;
    expiry_date: cal::local_date;
    reorder_threshold: int32;
    reorder_quantity: int32;
  }

  type ReorderRequest {
    required item: InventoryItem;
    required quantity: int32;
    required status: ReorderStatus { default := ReorderStatus.Pending; };
    required created_at: datetime { default := datetime_current(); };
  }

  scalar type ReorderStatus extending enum<Pending, Sent, Confirmed, Cancelled>;

  type ColdChainUnit {
    required name: str;
    required location: str;
    required min_temp_c: float32;
    required max_temp_c: float32;
    multi readings: ColdChainReading;
  }

  type ColdChainReading {
    required ts: datetime;
    required temp_c: float32;
  }

  type BedAsset {
    required room: str;
    required bed_id: str { constraint exclusive; };
    required status: BedStatus { default := BedStatus.Available; };
    patient: Patient;
    admitted_at: datetime;
    predicted_discharge: datetime;
  }

  scalar type BedStatus extending enum<Available, Occupied, PendingDischarge, Maintenance>;
}
