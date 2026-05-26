"""
Project Apollo — Enclosure CAD Script
======================================
Builds a closeable rectangular enclosure with:
  - A snap-fit lid (no separate hinge hardware)
  - Internal layout: 2×2 grid where the LEFT column is one
    full-height merged compartment (for RPi + breadboard),
    and the RIGHT column is split into TOP and BOTTOM cells.

Grid schematic (top-down view of interior):
  ┌──────────────┬───────────┐
  │              │  RIGHT-T  │
  │   LEFT       ├───────────┤
  │  (full H)    │  RIGHT-B  │
  └──────────────┴───────────┘

Run inside FreeCAD via Macro > Execute Macro.
All dimensions are named variables — never hardcoded in geometry calls.
"""

import os
import sys
import traceback

try:
    import FreeCAD
    import Part

    FREECAD_AVAILABLE = True
except ImportError:
    FREECAD_AVAILABLE = False
    print("WARNING: FreeCAD not found. This script must be run inside FreeCAD.")
    print("Printing dimension summary only.\n")


OUTER_W = 120.0  
OUTER_D = 75.0  
OUTER_H = 40.0  
WALL_T = 3.0  
FLOOR_T = 2.5  
LID_T = 2.5  

FIT_TOL = 0.2  

DIVIDER_T = 2.0  
LEFT_FRAC = 0.55  
RIGHT_MID_Z_FRAC = 0.50  

INNER_W = OUTER_W - 2 * WALL_T  
INNER_D = OUTER_D - 2 * WALL_T  
INNER_H = OUTER_H - FLOOR_T  

LEFT_INNER_W = INNER_W * LEFT_FRAC - DIVIDER_T / 2.0
RIGHT_INNER_W = INNER_W * (1.0 - LEFT_FRAC) - DIVIDER_T / 2.0
RIGHT_MID_Z = (
    INNER_H * RIGHT_MID_Z_FRAC
)  

SNAP_CLIP_W = 8.0  
SNAP_CLIP_H = 4.0  
SNAP_CLIP_T = 1.2  
SNAP_CLIP_HOOK = 0.8  
SNAP_LIP_H = 2.0  
SNAP_LIP_T = 1.5  

USB_W = 14.0
USB_H = 7.0
USB_Z_BOT = 11.0  
USB_CHAMFER = 0.5

SLOT_W = 52.0
SLOT_H = 6.0
SLOT_CHAMFER = 1.0
SNAP_TAB_W = 3.0  
SNAP_TAB_H = 3.0  
SNAP_TAB_PROUD = 1.5  

VENT_W = 1.5
VENT_H = 20.0
VENT_N = 4

RPI_MOUNT_X = 58.0
RPI_MOUNT_Y = 23.0
STANDOFF_H = 5.0
STANDOFF_OD = 5.0
STANDOFF_HOLE_D = 2.05
STANDOFF_HOLE_DEPTH = 4.0

BOSS_OD = 6.0
BOSS_H = 5.0
BOSS_HOLE_D = 2.5
BOSS_INSET = 5.0

RAIL_W = 3.0
RAIL_H = 3.0
RAIL_L = 20.0
RAIL_Y_FROM_REAR = 15.0

FOOT_D = 3.0
FOOT_DEPTH = 1.0
FOOT_INSET = 8.0

LID_HOLE_D = 3.2
LID_HOLE_INSET = 5.0



def vec(x, y, z):
    return FreeCAD.Vector(x, y, z)


def box(w, d, h, pos=(0, 0, 0)):
    """Create a Part box solid."""
    s = Part.makeBox(w, d, h)
    s.translate(vec(*pos))
    return s


def cylinder(r, h, pos=(0, 0, 0)):
    """Create a vertical Part cylinder solid."""
    s = Part.makeCylinder(r, h)
    s.translate(vec(*pos))
    return s


def subtract(base, tool):
    return base.cut(tool)


def unite(base, tool):
    return base.fuse(tool)




def build():
    current_op = "document setup"
    try:
        doc_name = "ApolloEnclosure"
        if doc_name in FreeCAD.listDocuments():
            FreeCAD.closeDocument(doc_name)
        doc = FreeCAD.newDocument(doc_name)


        current_op = "outer box"
        shell = box(OUTER_W, OUTER_D, OUTER_H)

        current_op = "inner cavity"
        cavity = box(INNER_W, INNER_D, INNER_H, pos=(WALL_T, WALL_T, FLOOR_T))
        shell = subtract(shell, cavity)


        current_op = "vertical grid divider"
        vert_div_x = WALL_T + LEFT_INNER_W  
        vert_div = box(DIVIDER_T, INNER_D, INNER_H, pos=(vert_div_x, WALL_T, FLOOR_T))
        shell = unite(shell, vert_div)

        current_op = "horizontal grid divider (right column)"
        horiz_div_x = vert_div_x + DIVIDER_T  
        horiz_div_z = FLOOR_T + RIGHT_MID_Z  
        horiz_div = box(
            RIGHT_INNER_W, INNER_D, DIVIDER_T, pos=(horiz_div_x, WALL_T, horiz_div_z)
        )
        shell = unite(shell, horiz_div)

        current_op = "snap-fit lid lip"
        lip_front = box(
            OUTER_W, SNAP_LIP_T, SNAP_LIP_H, pos=(0, OUTER_D - SNAP_LIP_T, OUTER_H)
        )
        shell = unite(shell, lip_front)
        lip_rear = box(OUTER_W, SNAP_LIP_T, SNAP_LIP_H, pos=(0, 0, OUTER_H))
        shell = unite(shell, lip_rear)
        lip_left = box(SNAP_LIP_T, OUTER_D, SNAP_LIP_H, pos=(0, 0, OUTER_H))
        shell = unite(shell, lip_left)
        lip_right = box(
            SNAP_LIP_T, OUTER_D, SNAP_LIP_H, pos=(OUTER_W - SNAP_LIP_T, 0, OUTER_H)
        )
        shell = unite(shell, lip_right)

        current_op = "USB cutout"
        usb_x = (OUTER_W - USB_W) / 2.0
        usb_z = FLOOR_T + USB_Z_BOT
        usb_cut = box(
            USB_W, WALL_T + 2, USB_H, pos=(usb_x, OUTER_D - WALL_T - 1, usb_z)
        )
        shell = subtract(shell, usb_cut)

        current_op = "sensor slot"
        slot_x = (OUTER_W - SLOT_W) / 2.0
        slot_z = (OUTER_H - SLOT_H) / 2.0
        slot_cut = box(SLOT_W, WALL_T + 2, SLOT_H, pos=(slot_x, -1, slot_z))
        shell = subtract(shell, slot_cut)

        current_op = "sensor slot retention tab"
        tab_x = (OUTER_W - SNAP_TAB_W) / 2.0
        tab_z = slot_z + SLOT_H - SNAP_TAB_H  
        tab = box(SNAP_TAB_W, SNAP_TAB_PROUD, SNAP_TAB_H, pos=(tab_x, WALL_T, tab_z))
        shell = unite(shell, tab)

        current_op = "left ventilation slots"
        inner_span_x = (
            OUTER_W - 2 * WALL_T
        )  
        vent_z = (OUTER_H - VENT_H) / 2.0
        vent_spacing_left = OUTER_D / (VENT_N + 1)
        for i in range(1, VENT_N + 1):
            vy = i * vent_spacing_left - VENT_W / 2.0
            vent = box(WALL_T + 2, VENT_W, VENT_H, pos=(-1, vy, vent_z))
            shell = subtract(shell, vent)

        current_op = "right ventilation slots"
        for i in range(1, VENT_N + 1):
            vy = i * vent_spacing_left - VENT_W / 2.0
            vent = box(
                WALL_T + 2, VENT_W, VENT_H, pos=(OUTER_W - WALL_T - 1, vy, vent_z)
            )
            shell = subtract(shell, vent)

        current_op = "RPi standoffs"
        so_ox = WALL_T + (LEFT_INNER_W - RPI_MOUNT_X) / 2.0
        so_oy = WALL_T + (INNER_D - RPI_MOUNT_Y) / 2.0 + 8.0  
        rpi_offsets = [
            (0, 0),
            (RPI_MOUNT_X, 0),
            (0, RPI_MOUNT_Y),
            (RPI_MOUNT_X, RPI_MOUNT_Y),
        ]
        for dx, dy in rpi_offsets:
            so = cylinder(
                STANDOFF_OD / 2.0, STANDOFF_H, pos=(so_ox + dx, so_oy + dy, FLOOR_T)
            )
            shell = unite(shell, so)
            hole = cylinder(
                STANDOFF_HOLE_D / 2.0,
                STANDOFF_HOLE_DEPTH,
                pos=(so_ox + dx, so_oy + dy, FLOOR_T),
            )
            shell = subtract(shell, hole)

        current_op = "corner bosses"
        boss_positions = [
            (WALL_T + BOSS_INSET, WALL_T + BOSS_INSET),
            (OUTER_W - WALL_T - BOSS_INSET, WALL_T + BOSS_INSET),
            (WALL_T + BOSS_INSET, OUTER_D - WALL_T - BOSS_INSET),
            (OUTER_W - WALL_T - BOSS_INSET, OUTER_D - WALL_T - BOSS_INSET),
        ]
        for bx, by in boss_positions:
            boss = cylinder(BOSS_OD / 2.0, BOSS_H, pos=(bx, by, FLOOR_T))
            shell = unite(shell, boss)
            bhole = cylinder(BOSS_HOLE_D / 2.0, BOSS_H, pos=(bx, by, FLOOR_T))
            shell = subtract(shell, bhole)

        current_op = "breadboard retention rails"
        rail_y = WALL_T + RAIL_Y_FROM_REAR
        rail_l = box(RAIL_W, RAIL_L, RAIL_H, pos=(WALL_T, rail_y, FLOOR_T))
        shell = unite(shell, rail_l)
        rail_r = box(RAIL_W, RAIL_L, RAIL_H, pos=(vert_div_x - RAIL_W, rail_y, FLOOR_T))
        shell = unite(shell, rail_r)

        current_op = "foot recesses"
        foot_positions = [
            (FOOT_INSET, FOOT_INSET),
            (OUTER_W - FOOT_INSET, FOOT_INSET),
            (FOOT_INSET, OUTER_D - FOOT_INSET),
            (OUTER_W - FOOT_INSET, OUTER_D - FOOT_INSET),
        ]
        for fx, fy in foot_positions:
            foot = cylinder(FOOT_D / 2.0, FOOT_DEPTH + 1, pos=(fx, fy, -1))
            shell = subtract(shell, foot)


        current_op = "lid base plate"
        lid = box(OUTER_W, OUTER_D, LID_T, pos=(0, 0, OUTER_H + SNAP_LIP_H))

        current_op = "lid inner skirt"
        skirt_t = SNAP_LIP_T - FIT_TOL
        skirt_h = SNAP_LIP_H + FIT_TOL  
        skirt_z = OUTER_H + SNAP_LIP_H - skirt_h
        lid_sk_f = box(OUTER_W, skirt_t, skirt_h, pos=(0, OUTER_D - skirt_t, skirt_z))
        lid = unite(lid, lid_sk_f)
        lid_sk_r = box(OUTER_W, skirt_t, skirt_h, pos=(0, 0, skirt_z))
        lid = unite(lid, lid_sk_r)
        lid_sk_l = box(skirt_t, OUTER_D, skirt_h, pos=(0, 0, skirt_z))
        lid = unite(lid, lid_sk_l)
        lid_sk_rr = box(skirt_t, OUTER_D, skirt_h, pos=(OUTER_W - skirt_t, 0, skirt_z))
        lid = unite(lid, lid_sk_rr)

        current_op = "snap clip hooks"
        hook_depth = SNAP_CLIP_HOOK
        hook_h = SNAP_CLIP_H

        def add_hook(lid_shape, hx, hy, hz, hw, hd, hh):
            h = box(hw, hd, hh, pos=(hx, hy, hz))
            return unite(lid_shape, h)

        clip_z = skirt_z  
        for cx_frac in [0.30, 0.70]:
            cx = OUTER_W * cx_frac - SNAP_CLIP_W / 2.0
            lid = add_hook(
                lid,
                cx,
                OUTER_D - skirt_t - hook_depth,
                clip_z,
                SNAP_CLIP_W,
                hook_depth,
                hook_h,
            )
        for cx_frac in [0.30, 0.70]:
            cx = OUTER_W * cx_frac - SNAP_CLIP_W / 2.0
            lid = add_hook(lid, cx, skirt_t, clip_z, SNAP_CLIP_W, hook_depth, hook_h)
        cy_mid = OUTER_D / 2.0 - SNAP_CLIP_W / 2.0
        lid = add_hook(lid, skirt_t, cy_mid, clip_z, hook_depth, SNAP_CLIP_W, hook_h)
        lid = add_hook(
            lid,
            OUTER_W - skirt_t - hook_depth,
            cy_mid,
            clip_z,
            hook_depth,
            SNAP_CLIP_W,
            hook_h,
        )

        current_op = "lid screw holes"
        lid_z0 = OUTER_H + SNAP_LIP_H
        for lx, ly in [
            (LID_HOLE_INSET, LID_HOLE_INSET),
            (OUTER_W - LID_HOLE_INSET, LID_HOLE_INSET),
            (LID_HOLE_INSET, OUTER_D - LID_HOLE_INSET),
            (OUTER_W - LID_HOLE_INSET, OUTER_D - LID_HOLE_INSET),
        ]:
            lhole = cylinder(
                LID_HOLE_D / 2.0, LID_T + skirt_h + 2, pos=(lx, ly, lid_z0 - 1)
            )
            lid = subtract(lid, lhole)


        current_op = "add MainShell to document"
        main_obj = doc.addObject("Part::Feature", "MainShell")
        main_obj.Shape = shell

        current_op = "add Lid to document"
        lid_obj = doc.addObject("Part::Feature", "Lid")
        lid_obj.Shape = lid

        doc.recompute()


        current_op = "STL export"
        stl_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "stl")
        os.makedirs(stl_dir, exist_ok=True)

        shell.exportStl(os.path.join(stl_dir, "MainShell.stl"))
        lid.exportStl(os.path.join(stl_dir, "Lid.stl"))

        print("=" * 60)
        print("Apollo Enclosure — Build Complete")
        print("=" * 60)
        print(f"  Outer dims : {OUTER_W} × {OUTER_D} × {OUTER_H} mm")
        print(
            f"  Left cell  : {LEFT_INNER_W:.1f} × {INNER_D:.1f} × {INNER_H:.1f} mm (full height)"
        )
        print(
            f"  Right-Top  : {RIGHT_INNER_W:.1f} × {INNER_D:.1f} × {RIGHT_MID_Z:.1f} mm"
        )
        print(
            f"  Right-Bot  : {RIGHT_INNER_W:.1f} × {INNER_D:.1f} × {INNER_H - RIGHT_MID_Z - DIVIDER_T:.1f} mm"
        )
        print(
            f"  Lid        : snap-fit with {SNAP_LIP_H} mm lip + {SNAP_CLIP_HOOK} mm hooks"
        )
        print(f"  STL dir    : {stl_dir}")
        print("Exported: MainShell.stl, Lid.stl")

    except Exception:
        print(f"\n!!! ERROR during operation: '{current_op}' !!!")
        traceback.print_exc()
        raise



if FREECAD_AVAILABLE:
    build()
else:
    print("═" * 60)
    print("Apollo Enclosure — Dimension Summary (dry run)")
    print("═" * 60)
    INNER_W_dry = OUTER_W - 2 * WALL_T
    INNER_D_dry = OUTER_D - 2 * WALL_T
    INNER_H_dry = OUTER_H - FLOOR_T
    LEFT_W_dry = INNER_W_dry * LEFT_FRAC - DIVIDER_T / 2.0
    RIGHT_W_dry = INNER_W_dry * (1 - LEFT_FRAC) - DIVIDER_T / 2.0
    RIGHT_MID = INNER_H_dry * RIGHT_MID_Z_FRAC
    print(f"  Outer box        : {OUTER_W} × {OUTER_D} × {OUTER_H} mm")
    print(f"  Wall / Floor / Lid : {WALL_T} / {FLOOR_T} / {LID_T} mm")
    print(
        f"  Inner space      : {INNER_W_dry:.1f} × {INNER_D_dry:.1f} × {INNER_H_dry:.1f} mm"
    )
    print(
        f"  LEFT compartment : {LEFT_W_dry:.1f} × {INNER_D_dry:.1f} × {INNER_H_dry:.1f} mm (full height)"
    )
    print(
        f"  RIGHT-TOP cell   : {RIGHT_W_dry:.1f} × {INNER_D_dry:.1f} × {RIGHT_MID:.1f} mm"
    )
    print(
        f"  RIGHT-BOT cell   : {RIGHT_W_dry:.1f} × {INNER_D_dry:.1f} × {INNER_H_dry - RIGHT_MID - DIVIDER_T:.1f} mm"
    )
    print(f"  Snap lip height  : {SNAP_LIP_H} mm | Hook undercut : {SNAP_CLIP_HOOK} mm")
    print(f"  Lid skirt depth  : {SNAP_LIP_H} mm")
    print("═" * 60)
