// ============================================================================
// HPM LABEL SYSTEM - SUPABASE & PARSER CONFIGURATION
// Ganti SUPABASE_URL & SUPABASE_ANON_KEY dengan milik project HPM PCC Anda
// ============================================================================

const SUPABASE_URL = 'https://tiblbywclccicrptavrm.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_hRJJEWHTMD4-6c88qIaDAA_Ih4tNjiC';

const isConfigured = SUPABASE_URL !== 'YOUR_SUPABASE_URL' && SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY';
const db = (window.supabase && isConfigured)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// Tabel Konversi 64 Karakter Barcode / Checksum HPM
const HPM_CHAR_MAP = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*()_[=]|\\:;\"<>?";

function getHpmChar(index) {
  const idx = parseInt(index, 10);
  if (isNaN(idx) || idx < 0 || idx >= HPM_CHAR_MAP.length) return "";
  return HPM_CHAR_MAP[idx];
}

function formatDelDate(yyyymmdd) {
  if (!yyyymmdd || yyyymmdd.length < 8) return yyyymmdd || "";
  return `${yyyymmdd.substring(6, 8)}-${yyyymmdd.substring(4, 6)}`;
}

// Parser TXT PCC HPM (Tab-Separated / Fixed-Width EDI)
function parseTxtPcc(txtContent) {
  const lines = txtContent.split(/\r?\n/).filter(l => l.trim() !== "");
  const parsedRows = [];

  for (const line of lines) {
    if (line.startsWith("HIDNHPM")) continue;

    if (line.includes("\t")) {
      const cols = line.split("\t").map(c => c.trim());
      if (cols.length >= 14) {
        const partNo = cols[0] || "";
        const prodSeq = cols[12] || "";
        parsedRows.push({
          unique_key: `${partNo}|${prodSeq}`,
          part_no: partNo,
          part_name: cols[1] || "",
          from_code: cols[2] || "",
          to_code: cols[3] || "",
          supply_addr: cols[4] || "",
          next_supply_addr: cols[5] || "",
          ms_id: cols[6] || "",
          inventory_cat: cols[7] || "",
          ps_code: cols[8] || "",
          order_class: cols[9] || "",
          sp_order_no: cols[10] || "",
          color_code: cols[11] || "",
          prod_seq: prodSeq,
          kd_lot: cols[13] || "",
          ship_qty: parseInt(cols[14], 10) || 0,
          ship_date: cols[15] || "",
          ship_time: cols[16] || "",
          barcode_value: cols[17] || "",
          barcode_visual: cols[18] || "",
          qr_value: cols[19] || "",
          del_date: cols[20] || "",
          slip: cols[21] || ""
        });
      }
      continue;
    }

    const slip = line.substring(0, 14).trim();
    const orderAndPlant = line.substring(15, 35).trim();
    const prodSeq = orderAndPlant.substring(0, 7).trim();
    const partNo = line.substring(70, 87).trim();
    const partName = line.substring(105, 130).trim();
    const qtyRaw = line.substring(140, 148).trim();
    const delDateRaw = line.substring(148, 156).trim();
    const barcodeRaw = line.substring(160, 195).trim();
    const timeAndClass = line.substring(195, 205).trim();

    if (partNo) {
      parsedRows.push({
        unique_key: `${partNo}|${prodSeq || slip}`,
        part_no: partNo,
        part_name: partName,
        from_code: line.substring(36, 43).trim(),
        to_code: line.substring(44, 55).trim(),
        supply_addr: line.substring(56, 62).trim(),
        next_supply_addr: line.substring(63, 70).trim(),
        ms_id: line.substring(50, 56).trim(),
        inventory_cat: line.substring(160, 166).trim(),
        ps_code: "",
        order_class: timeAndClass.split(/\s+/)[1] || "",
        sp_order_no: slip,
        color_code: partNo.split(/\s+/)[1] || "",
        prod_seq: prodSeq,
        kd_lot: barcodeRaw.substring(4, 15).trim(),
        ship_qty: parseInt(qtyRaw, 10) || 1,
        ship_date: delDateRaw,
        ship_time: timeAndClass.split(/\s+/)[0] || "",
        barcode_value: barcodeRaw,
        barcode_visual: barcodeRaw,
        qr_value: barcodeRaw,
        del_date: formatDelDate(delDateRaw),
        slip: slip
      });
    }
  }
  return parsedRows;
}

// Parser TXT SLIP HPM (Tab-Separated / Fixed-Width EDI)
function parseTxtSlip(txtContent) {
  const lines = txtContent.split(/\r?\n/).filter(l => l.trim() !== "");
  const parsedRows = [];

  for (const line of lines) {
    if (line.startsWith("HIDNHPM")) continue;

    if (line.includes("\t")) {
      const cols = line.split("\t").map(c => c.trim());
      if (cols.length >= 14) {
        const partNo = cols[0] || "";
        const prodSeq = cols[12] || "";
        const slip = cols[21] || "";
        parsedRows.push({
          unique_key: `${slip}|${partNo}|${prodSeq}`,
          part_no: partNo,
          part_name: cols[1] || "",
          from_code: cols[2] || "",
          to_code: cols[3] || "",
          supply_addr: cols[4] || "",
          next_supply_addr: cols[5] || "",
          dc_no: cols[6] || "",
          inventory_cat: cols[7] || "",
          ps_code: cols[8] || "",
          order_class: cols[9] || "",
          sp_order_no: cols[10] || "",
          color_code: cols[11] || "",
          prod_seq: prodSeq,
          kd_lot: cols[13] || "",
          ship_qty: parseInt(cols[14], 10) || 0,
          ship_date: cols[15] || "",
          ship_time: cols[16] || "",
          barcode_value: cols[17] || "",
          barcode_visual: cols[18] || "",
          qr_value: cols[19] || "",
          del_date: cols[20] || "",
          slip: slip,
          dc_no_2: cols[22] || cols[6] || ""
        });
      }
      continue;
    }

    const slip = line.substring(0, 14).trim();
    const orderInfo = line.substring(15, 29).trim();
    const fromCode = line.substring(30, 38).trim();
    const toCode = line.substring(45, 53).trim();
    const nextSupply = line.substring(54, 65).trim();
    const partFull = line.substring(66, 85).trim();
    const partNo = partFull.substring(0, 14).trim();
    const colorCode = partFull.substring(14).trim();
    const partName = line.substring(98, 125).trim();
    const kdLot = line.substring(126, 136).trim();
    const barcodeRaw = line.substring(137, 174).trim();
    const supplyAddr = line.substring(175, 185).trim();
    const tailStr = line.substring(186).trim();

    const delDateRaw = tailStr.substring(0, 8);
    const shipTimeRaw = tailStr.length >= 12 ? `${tailStr.substring(8, 10)}:${tailStr.substring(10, 12)}` : "";
    const qtyRaw = tailStr.length > 12 ? tailStr.substring(12) : "0";
    const prodSeq = barcodeRaw.length >= 21 ? barcodeRaw.substring(15, 21).trim() : orderInfo.split(/\s+/)[0];

    if (partNo || slip) {
      parsedRows.push({
        unique_key: `${slip}|${partNo}|${prodSeq}`,
        part_no: partNo,
        part_name: partName,
        from_code: fromCode,
        to_code: toCode,
        supply_addr: supplyAddr,
        next_supply_addr: nextSupply,
        dc_no: orderInfo.split(/\s+/)[2] || "",
        inventory_cat: barcodeRaw.slice(-6).trim(),
        ps_code: "",
        order_class: orderInfo.split(/\s+/)[1] || "",
        sp_order_no: slip,
        color_code: colorCode,
        prod_seq: prodSeq,
        kd_lot: kdLot,
        ship_qty: parseInt(qtyRaw, 10) || 0,
        ship_date: delDateRaw,
        ship_time: shipTimeRaw,
        barcode_value: barcodeRaw,
        barcode_visual: barcodeRaw,
        qr_value: barcodeRaw,
        del_date: formatDelDate(delDateRaw),
        slip: slip,
        dc_no_2: orderInfo.split(/\s+/)[2] || ""
      });
    }
  }
  return parsedRows;
}
// =========================================================================
// AUTO-ROUTER DATABASE: OTOMATIS BELOKKAN KE TABEL _ALOZ SAAT MODE ALOZ_BLSI
// =========================================================================
function getHpmTable(baseTable) {
  const mode = localStorage.getItem('hpm_active_mode') || 'PLANT2';
  if (mode === 'ALOZ_BLSI') {
    const mapAloz = {
      'hpm_data_label': 'hpm_data_label_aloz',
      'hpm_data_slip': 'hpm_data_slip_aloz',
      'hpm_weekly': 'hpm_weekly_aloz',
      'hpm_master_part': 'hpm_master_part_aloz'
    };
    return mapAloz[baseTable] || baseTable;
  }
  return baseTable;
}

if (typeof db !== 'undefined' && db && typeof db.from === 'function') {
  const originalFrom = db.from.bind(db);
  db.from = function(tableName) {
    return originalFrom(getHpmTable(tableName));
  };
}
