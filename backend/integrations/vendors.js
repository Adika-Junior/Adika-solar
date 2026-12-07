// Central list of supported vendor keys — shared by the Integration model
// (schema enum) and the adapter registry (lookup keys), so both always agree.
const VENDORS = [
  "solaredge",
  "enphase",
  "huawei_fusionsolar",
  "growatt",
  "sma",
  "fronius",
];

module.exports = { VENDORS };
