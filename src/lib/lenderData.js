// ─────────────────────────────────────────────────────
// All lender rate tables — ported from lender_programs.py
// ─────────────────────────────────────────────────────

export const FRFCU_UNSECURED = {
  "Tier 0 (740-850)": { score_min:740,score_max:850,rate_84:0.1099,rate_120:0.1199,max_dti:0.60,udr:0.38,tradelines:"Min 4 (12-month history)" },
  "Tier 1 (680-739)": { score_min:680,score_max:739,rate_84:0.1249,rate_120:0.1299,max_dti:0.60,udr:0.38,tradelines:"Min 4 (12-month history)" },
  "Tier 2 (640-679)": { score_min:640,score_max:679,rate_84:0.1399,rate_120:null, max_dti:0.55,udr:0.35,tradelines:"Min 2 (12-month history, within 2 yrs)" },
  "Tier 3 (600-639)": { score_min:600,score_max:639,rate_84:0.1799,rate_120:null, max_dti:0.45,udr:0.30,tradelines:"Zero tradelines acceptable" },
};

export const FRFCU_SECURED = {
  "Tier 0 (800-850)": { score_min:800,score_max:850,rate_84:0.0949,rate_120:0.0999,rate_180:0.1099,max_dti:0.60,udr:0.38,tradelines:"Min 4 (12-month history)" },
  "Tier 1 (740-799)": { score_min:740,score_max:799,rate_84:0.0999,rate_120:0.1099,rate_180:0.1199,max_dti:0.60,udr:0.38,tradelines:"Min 4 (12-month history)" },
  "Tier 2 (680-739)": { score_min:680,score_max:739,rate_84:0.1149,rate_120:0.1199,rate_180:0.1299,max_dti:0.55,udr:0.35,tradelines:"Min 2 (12-month history, within 2 yrs)" },
};

export const USAL_TIERS = {
  "Tier 1 (780+)":    { score_min:780,score_max:850,rate_84:0.0799,rate_120:0.0824,rate_144:0.0849,rate_180:0.0874,rate_240:0.0974,max_dti:0.40,max_pti:0.10,udr:0.20 },
  "Tier 2 (760-779)": { score_min:760,score_max:779,rate_84:0.0949,rate_120:0.0974,rate_144:0.0999,rate_180:0.1024,rate_240:0.1124,max_dti:0.40,max_pti:0.10,udr:0.20 },
};

export const SEATTLE_POOLS = [
  {score_min:840,score_max:999,r_84:0.0774,r_120:0.0799,r_180:0.0812,r_240:0.0824,r_360:0.0862},
  {score_min:820,score_max:839,r_84:0.0774,r_120:0.0799,r_180:0.0812,r_240:0.0824,r_360:0.0862},
  {score_min:800,score_max:819,r_84:0.0774,r_120:0.0799,r_180:0.0812,r_240:0.0824,r_360:0.0862},
  {score_min:780,score_max:799,r_84:0.0884,r_120:0.0909,r_180:0.0922,r_240:0.0934,r_360:0.0972},
  {score_min:760,score_max:779,r_84:0.0919,r_120:0.0944,r_180:0.0957,r_240:0.0969,r_360:0.1007},
  {score_min:740,score_max:759,r_84:0.1044,r_120:0.1069,r_180:0.1082,r_240:0.1094,r_360:0.1132},
  {score_min:720,score_max:739,r_84:0.1154,r_120:0.1179,r_180:0.1192,r_240:0.1204,r_360:0.1863},
  {score_min:700,score_max:719,r_84:0.1279,r_120:0.1304,r_180:0.1317,r_240:0.1329,r_360:0.1863},
];

export const SEATTLE_NON_POOLS = [
  {score_min:840,score_max:999,r_84:0.0824,r_120:0.0849,r_180:0.0862,r_240:0.0874,r_360:0.0912},
  {score_min:820,score_max:839,r_84:0.0824,r_120:0.0849,r_180:0.0862,r_240:0.0874,r_360:0.0912},
  {score_min:800,score_max:819,r_84:0.0824,r_120:0.0849,r_180:0.0862,r_240:0.0874,r_360:0.0912},
  {score_min:780,score_max:799,r_84:0.0934,r_120:0.0959,r_180:0.0972,r_240:0.0984,r_360:0.1022},
  {score_min:760,score_max:779,r_84:0.0969,r_120:0.0994,r_180:0.1007,r_240:0.1019,r_360:0.1057},
  {score_min:740,score_max:759,r_84:0.1094,r_120:0.1119,r_180:0.1132,r_240:0.1144,r_360:0.1182},
  {score_min:720,score_max:739,r_84:0.1204,r_120:0.1229,r_180:0.1242,r_240:0.1254,r_360:0.1913},
  {score_min:700,score_max:719,r_84:0.1329,r_120:0.1354,r_180:0.1367,r_240:0.1379,r_360:0.1913},
];

export const SEATTLE_TERMS = [84, 120, 180, 240, 360];
export const SEATTLE_TERM_KEYS = {84:"r_84",120:"r_120",180:"r_180",240:"r_240",360:"r_360"};

export const FI_CONNECT_TIERS = [
  {score_min:800,score_max:999,max_gross:160000,r_60:0.0749,r_84:0.0769,r_120:0.0794,r_180:0.0819,r_240:0.0819},
  {score_min:740,score_max:799,max_gross:125000,r_60:0.0849,r_84:0.0869,r_120:0.0894,r_180:0.0919,r_240:0.0919},
  {score_min:720,score_max:739,max_gross: 75000,r_60:0.0899,r_84:0.0919,r_120:0.0969,r_180:0.1019,r_240:0.1119},
  {score_min:700,score_max:719,max_gross: 75000,r_60:0.0999,r_84:0.1019,r_120:0.1069,r_180:0.1119,r_240:0.1219},
  {score_min:680,score_max:699,max_gross: 60000,r_60:0.1199,r_84:0.1199,r_120:0.1249,r_180:0.1299,r_240:0.1399},
  {score_min:660,score_max:679,max_gross: 50000,r_60:0.1199,r_84:0.1199,r_120:0.1299,r_180:null,  r_240:null},
];
export const FI_CONNECT_TERMS = [60, 84, 120, 180, 240];
export const FI_CONNECT_TERM_KEYS = {60:"r_60",84:"r_84",120:"r_120",180:"r_180",240:"r_240"};

export const LFCU_TIERS = [
  {score_min:781,score_max:999,r_120:0.0875,r_180:0.0900,r_240:0.0925,max_net:100000},
  {score_min:751,score_max:780,r_120:0.0975,r_180:0.1000,r_240:0.1025,max_net:100000},
  {score_min:731,score_max:750,r_120:0.1075,r_180:0.1100,r_240:0.1125,max_net:100000},
  {score_min:701,score_max:730,r_120:0.1175,r_180:0.1200,r_240:0.1225,max_net:100000},
  {score_min:681,score_max:700,r_120:0.1325,r_180:0.1350,r_240:0.1375,max_net: 75000},
  {score_min:660,score_max:680,r_120:0.1425,r_180:0.1450,r_240:0.1475,max_net: 75000},
];
export const LFCU_TERMS = [120, 180, 240];
export const LFCU_TERM_KEYS = {120:"r_120",180:"r_180",240:"r_240"};

export const FI_CONNECT_STATES = {
  Alabama:{min_gross:10000,"3mo_program":true},Alaska:{min_gross:26000,"3mo_program":false},
  Arizona:{min_gross:10000,"3mo_program":true},Arkansas:{min_gross:10000,"3mo_program":true},
  Colorado:{min_gross:76000,"3mo_program":true},Connecticut:{min_gross:51000,"3mo_program":false},
  DC:{min_gross:26000,"3mo_program":true},Florida:{min_gross:10000,"3mo_program":true},
  Georgia:{min_gross:10000,"3mo_program":true},Illinois:{min_gross:41000,"3mo_program":true},
  Indiana:{min_gross:75000,"3mo_program":true},Iowa:{min_gross:10000,"3mo_program":true},
  Kansas:{min_gross:10000,"3mo_program":true},Kentucky:{min_gross:16000,"3mo_program":true},
  Maryland:{min_gross:10000,"3mo_program":true},Massachusetts:{min_gross:10000,"3mo_program":true},
  Minnesota:{min_gross:101000,"3mo_program":true},Missouri:{min_gross:10000,"3mo_program":true},
  Nebraska:{min_gross:26000,"3mo_program":true},"New Hampshire":{min_gross:11000,"3mo_program":true},
  "New Jersey":{min_gross:51000,"3mo_program":false},"New Mexico":{min_gross:11000,"3mo_program":true},
  "New York":{min_gross:26000,"3mo_program":false},"North Carolina":{min_gross:26000,"3mo_program":true},
  Oklahoma:{min_gross:71000,"3mo_program":true},Oregon:{min_gross:51000,"3mo_program":true},
  Pennsylvania:{min_gross:36000,"3mo_program":false},"South Carolina":{min_gross:10000,"3mo_program":true},
  Tennessee:{min_gross:10000,"3mo_program":true},Texas:{min_gross:10000,"3mo_program":true},
  Utah:{min_gross:10000,"3mo_program":true},Virginia:{min_gross:36000,"3mo_program":true},
  "West Virginia":{min_gross:46000,"3mo_program":true},Wisconsin:{min_gross:10000,"3mo_program":true},
  Wyoming:{min_gross:10000,"3mo_program":true},
};

export const LFCU_EXCLUDED_STATES = new Set(["Texas"]);
