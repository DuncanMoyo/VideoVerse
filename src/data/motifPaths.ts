import { IllustrationMotif, MotifStroke } from './psalm84';

export type { MotifStroke };

export const MOTIF_STROKES: Record<IllustrationMotif, MotifStroke[]> = {
  mountains_watchtower: [
    // Far ridge
    {
      d: 'M 40 1120 Q 170 1015 310 1068 Q 460 955 620 1045 Q 760 980 865 1095',
      start: 0.05,
      end: 0.55,
      width: 1.0,
      opacity: 0.55,
      tone: 'muted',
    },
    // Midground ridge
    {
      d: 'M 25 1210 Q 195 1125 365 1178 Q 520 1095 695 1162 Q 805 1118 875 1198',
      start: 0.14,
      end: 0.65,
      width: 1.25,
      opacity: 0.82,
      tone: 'primary',
    },
    // Watchtower on crest
    {
      d: 'M 432 1032 L 438 964 L 484 964 L 490 1032 M 434 964 L 434 950 L 446 950 L 446 958 L 455 958 L 455 950 L 467 950 L 467 958 L 476 958 L 476 950 L 488 950 L 488 964',
      start: 0.25,
      end: 0.72,
      width: 1.15,
      opacity: 0.9,
      tone: 'accent',
    },
    { d: 'M 461 982 L 461 1004', start: 0.4, end: 0.78, width: 1.0, opacity: 0.75, tone: 'accent' },
    // Horizon baseline
    { d: 'M 75 1270 L 825 1270', start: 0.1, end: 0.58, width: 0.75, opacity: 0.35, tone: 'primary' },
    // Cypress trees
    {
      d: 'M 175 1252 L 175 1138 M 175 1138 Q 156 1184 164 1236 M 175 1138 Q 194 1184 186 1236',
      start: 0.3,
      end: 0.78,
      width: 1.0,
      opacity: 0.7,
      tone: 'primary',
      sway: true,
    },
    {
      d: 'M 212 1256 L 212 1168 M 212 1168 Q 198 1202 204 1242 M 212 1168 Q 226 1202 220 1242',
      start: 0.36,
      end: 0.82,
      width: 0.9,
      opacity: 0.58,
      tone: 'primary',
      sway: true,
    },
    {
      d: 'M 730 1254 L 730 1146 M 730 1146 Q 713 1188 720 1238 M 730 1146 Q 747 1188 740 1238',
      start: 0.34,
      end: 0.82,
      width: 1.0,
      opacity: 0.68,
      tone: 'primary',
      sway: true,
    },
    // Shimmer water lines
    {
      d: 'M 330 1308 L 570 1308 M 375 1330 L 525 1330 M 415 1352 L 485 1352',
      start: 0.42,
      end: 0.88,
      width: 0.8,
      opacity: 0.42,
      tone: 'primary',
      water: true,
    },
  ],

  temple_courts: [
    // Axis guideline
    {
      d: 'M 450 760 L 450 1340 M 90 1284 L 810 1284',
      start: 0.02,
      end: 0.35,
      width: 0.65,
      opacity: 0.25,
      tone: 'primary',
      dashed: true,
    },
    // Stepped courtyard plinth
    {
      d: 'M 110 1284 L 790 1284 M 145 1260 L 755 1260 M 180 1236 L 720 1236',
      start: 0.06,
      end: 0.46,
      width: 1.15,
      opacity: 0.85,
      tone: 'primary',
    },
    // Central sanctuary facade & pediment
    {
      d: 'M 280 1236 L 280 912 L 620 912 L 620 1236',
      start: 0.12,
      end: 0.56,
      width: 1.35,
      opacity: 0.92,
      tone: 'accent',
    },
    {
      d: 'M 262 912 L 638 912 L 638 886 L 262 886 Z M 274 886 L 450 812 L 626 886',
      start: 0.18,
      end: 0.6,
      width: 1.25,
      opacity: 0.9,
      tone: 'accent',
    },
    // Sanctuary arched portal
    {
      d: 'M 388 1236 L 388 1046 A 62 62 0 0 1 512 1046 L 512 1236',
      start: 0.25,
      end: 0.7,
      width: 1.45,
      opacity: 0.95,
      tone: 'accent',
    },
    {
      d: 'M 404 1236 L 404 1054 A 46 46 0 0 1 496 1054 L 496 1236',
      start: 0.32,
      end: 0.74,
      width: 0.9,
      opacity: 0.68,
      tone: 'primary',
    },
    // Fluted columns
    ...[316, 354, 546, 584].map((x, idx) => ({
      d: `M ${x - 8} 1236 L ${x - 8} 912 M ${x + 8} 1236 L ${x + 8} 912 M ${x} 1236 L ${x} 916 M ${x - 13} 920 L ${x + 13} 920`,
      start: 0.22 + idx * 0.04,
      end: 0.68 + idx * 0.04,
      width: 1.0,
      opacity: 0.82,
      tone: 'primary' as const,
    })),
    // Flanking courtyard wings & arches
    {
      d: 'M 184 1236 L 184 1030 L 280 1030 M 620 1030 L 716 1030 L 716 1236',
      start: 0.3,
      end: 0.74,
      width: 1.05,
      opacity: 0.78,
      tone: 'primary',
    },
    {
      d: 'M 206 1236 L 206 1106 A 26 26 0 0 1 258 1106 L 258 1236 M 642 1236 L 642 1106 A 26 26 0 0 1 694 1106 L 694 1236',
      start: 0.36,
      end: 0.8,
      width: 0.95,
      opacity: 0.75,
      tone: 'primary',
    },
    // Flanking watchtowers
    {
      d: 'M 136 1236 L 140 974 L 184 974 L 184 1236 M 136 974 L 136 958 L 147 958 L 147 966 L 157 966 L 157 958 L 167 958 L 167 966 L 176 966 L 176 958 L 186 958 L 186 974',
      start: 0.4,
      end: 0.84,
      width: 1.0,
      opacity: 0.72,
      tone: 'primary',
    },
    {
      d: 'M 716 1236 L 716 974 L 760 974 L 764 1236 M 714 974 L 714 958 L 724 958 L 724 966 L 733 966 L 733 958 L 743 958 L 743 966 L 753 966 L 753 958 L 764 958 L 764 974',
      start: 0.42,
      end: 0.86,
      width: 1.0,
      opacity: 0.72,
      tone: 'primary',
    },
    // Cypress trees
    {
      d: 'M 98 1284 L 98 1096 M 98 1096 Q 76 1164 85 1258 M 98 1096 Q 120 1164 111 1258',
      start: 0.46,
      end: 0.9,
      width: 1.0,
      opacity: 0.7,
      tone: 'primary',
      sway: true,
    },
    {
      d: 'M 802 1284 L 802 1096 M 802 1096 Q 780 1164 789 1258 M 802 1096 Q 824 1164 815 1258',
      start: 0.48,
      end: 0.92,
      width: 1.0,
      opacity: 0.7,
      tone: 'primary',
      sway: true,
    },
  ],

  pilgrim_path_river: [
    // Far ridge & distant sanctuary on Mount Zion
    {
      d: 'M 40 990 Q 210 940 370 974 Q 540 890 715 864 Q 815 878 865 930',
      start: 0.05,
      end: 0.5,
      width: 1.0,
      opacity: 0.58,
      tone: 'muted',
    },
    {
      d: 'M 588 878 L 588 830 L 626 830 L 626 808 L 704 808 L 704 830 L 744 830 L 744 872',
      start: 0.16,
      end: 0.62,
      width: 1.15,
      opacity: 0.88,
      tone: 'accent',
    },
    {
      d: 'M 648 854 L 648 828 A 17 17 0 0 1 682 828 L 682 854 M 665 808 L 665 788',
      start: 0.26,
      end: 0.68,
      width: 0.95,
      opacity: 0.8,
      tone: 'accent',
    },
    // Terraced hillsides
    {
      d: 'M 30 1092 Q 240 1038 455 1086 Q 660 1126 870 1044',
      start: 0.12,
      end: 0.58,
      width: 1.05,
      opacity: 0.7,
      tone: 'primary',
    },
    {
      d: 'M 30 1206 Q 260 1162 490 1202 Q 690 1236 870 1166',
      start: 0.2,
      end: 0.66,
      width: 1.1,
      opacity: 0.78,
      tone: 'primary',
    },
    // Winding pilgrim footpath
    {
      d: 'M 175 1378 C 255 1295, 415 1272, 438 1192 C 460 1118, 345 1074, 465 1018 C 560 974, 625 942, 665 886',
      start: 0.24,
      end: 0.82,
      width: 1.45,
      opacity: 0.92,
      tone: 'accent',
    },
    {
      d: 'M 225 1378 C 300 1302, 455 1278, 476 1196 C 498 1122, 386 1078, 496 1024 C 584 980, 642 946, 676 888',
      start: 0.28,
      end: 0.85,
      width: 0.8,
      opacity: 0.52,
      tone: 'primary',
    },
    // Quiet river below
    {
      d: 'M 40 1294 C 165 1246, 260 1296, 365 1252 C 455 1214, 520 1254, 620 1226',
      start: 0.32,
      end: 0.8,
      width: 1.0,
      opacity: 0.65,
      tone: 'primary',
    },
    {
      d: 'M 120 1290 L 205 1290 M 148 1308 L 190 1308 M 255 1276 L 320 1276',
      start: 0.42,
      end: 0.88,
      width: 0.75,
      opacity: 0.46,
      tone: 'accent',
      water: true,
    },
    // Olive tree on foreground rise
    {
      d: 'M 745 1280 Q 738 1212 752 1168 M 747 1206 Q 710 1180 688 1164 M 750 1192 Q 788 1162 810 1148',
      start: 0.36,
      end: 0.84,
      width: 1.15,
      opacity: 0.8,
      tone: 'primary',
      sway: true,
    },
    {
      d: 'M 668 1158 Q 708 1106 756 1120 Q 798 1102 834 1150 Q 810 1186 752 1178 Q 696 1188 668 1158 Z',
      start: 0.45,
      end: 0.9,
      width: 0.85,
      opacity: 0.62,
      tone: 'primary',
      sway: true,
    },
  ],

  celestial_radiance: [
    // Concentric dawn/starlight arcs above the pillars
    ...[140, 210, 285, 365].map((r, i) => ({
      d: `M ${450 - r} 1180 A ${r} ${r} 0 0 1 ${450 + r} 1180`,
      start: 0.08 + i * 0.07,
      end: 0.62 + i * 0.07,
      width: i === 0 ? 1.15 : 0.8,
      opacity: 0.62 - i * 0.1,
      tone: 'accent' as const,
    })),
    // Radiating fine geometric rays
    ...[-48, -28, -14, 0, 14, 28, 48].map((deg, idx) => {
      const rad = ((deg - 90) * Math.PI) / 180;
      const x1 = (450 + Math.cos(rad) * 155).toFixed(1);
      const y1 = (1180 + Math.sin(rad) * 155).toFixed(1);
      const x2 = (450 + Math.cos(rad) * 350).toFixed(1);
      const y2 = (1180 + Math.sin(rad) * 350).toFixed(1);
      return {
        d: `M ${x1} ${y1} L ${x2} ${y2}`,
        start: 0.16 + idx * 0.03,
        end: 0.72 + idx * 0.03,
        width: 0.65,
        opacity: 0.36,
        tone: 'accent' as const,
        dashed: true,
      };
    }),
    // Four tall sanctuary pillars
    ...[296, 386, 514, 604].map((x, idx) => ({
      d: `M ${x - 10} 1236 L ${x - 10} 960 M ${x + 10} 1236 L ${x + 10} 960 M ${x - 18} 960 L ${x + 18} 960 M ${x - 16} 1236 L ${x + 16} 1236`,
      start: 0.14 + idx * 0.04,
      end: 0.6 + idx * 0.04,
      width: 1.15,
      opacity: 0.88,
      tone: 'accent' as const,
    })),
    // Architrave & court base
    {
      d: 'M 255 950 L 645 950 M 266 936 L 634 936 M 200 1236 L 700 1236',
      start: 0.22,
      end: 0.68,
      width: 1.2,
      opacity: 0.9,
      tone: 'accent',
    },
    // Flanking cedars
    {
      d: 'M 140 1236 L 140 1054 M 140 1108 L 94 1076 M 140 1132 L 188 1098 M 140 1164 L 84 1136 M 78 1076 Q 140 1028 202 1076 M 64 1136 Q 140 1094 216 1136',
      start: 0.3,
      end: 0.8,
      width: 1.0,
      opacity: 0.72,
      tone: 'primary',
      sway: true,
    },
    {
      d: 'M 760 1236 L 760 1054 M 760 1108 L 714 1076 M 760 1132 L 808 1098 M 760 1164 L 704 1136 M 698 1076 Q 760 1028 822 1076 M 684 1136 Q 760 1094 836 1136',
      start: 0.34,
      end: 0.84,
      width: 1.0,
      opacity: 0.72,
      tone: 'primary',
      sway: true,
    },
    // Courtyard reflecting ripples
    {
      d: 'M 300 1296 Q 450 1320 600 1296 M 345 1328 Q 450 1346 555 1328 M 390 1358 Q 450 1370 510 1358',
      start: 0.4,
      end: 0.9,
      width: 0.85,
      opacity: 0.54,
      tone: 'accent',
      water: true,
    },
  ],

  sparrow_swallow_nest: [
    // Carved stone cornice ledge
    {
      d: 'M 75 1126 L 690 1126 L 712 1166 L 75 1166 M 75 1200 L 664 1200',
      start: 0.05,
      end: 0.52,
      width: 1.3,
      opacity: 0.88,
      tone: 'primary',
    },
    // Fluted capital & column below ledge
    {
      d: 'M 230 1200 L 230 1396 M 298 1200 L 298 1396 M 264 1200 L 264 1396 M 210 1166 Q 216 1198 230 1200 M 318 1166 Q 312 1198 298 1200',
      start: 0.12,
      end: 0.6,
      width: 1.1,
      opacity: 0.75,
      tone: 'primary',
    },
    // Ionic volute scrolls
    {
      d: 'M 214 1184 C 198 1184, 194 1166, 208 1166 C 220 1166, 220 1178, 211 1178',
      start: 0.22,
      end: 0.64,
      width: 0.9,
      opacity: 0.72,
      tone: 'accent',
    },
    {
      d: 'M 314 1184 C 330 1184, 334 1166, 320 1166 C 308 1166, 308 1178, 317 1178',
      start: 0.22,
      end: 0.64,
      width: 0.9,
      opacity: 0.72,
      tone: 'accent',
    },
    // Overhanging olive branch on left
    {
      d: 'M 55 1068 Q 130 1034 202 982 Q 248 948 294 940',
      start: 0.18,
      end: 0.65,
      width: 1.1,
      opacity: 0.82,
      tone: 'primary',
      sway: true,
    },
    {
      d: 'M 140 1022 Q 126 994 154 990 Q 160 1014 140 1022 Z M 184 990 Q 172 962 200 960 Q 204 984 184 990 Z M 228 962 Q 242 938 264 952 Q 250 972 228 962 Z',
      start: 0.3,
      end: 0.74,
      width: 0.85,
      opacity: 0.72,
      tone: 'primary',
      sway: true,
    },
    // Perched sparrow on cornice
    {
      d: 'M 332 1106 C 336 1084, 358 1074, 372 1082 C 384 1072, 400 1076, 404 1088 L 414 1091 L 404 1096 C 402 1112, 382 1120, 358 1118 L 316 1132 L 332 1106 Z',
      start: 0.3,
      end: 0.76,
      width: 1.3,
      opacity: 0.96,
      tone: 'accent',
    },
    {
      d: 'M 348 1096 Q 370 1092 380 1106 M 364 1118 L 362 1126 M 374 1118 L 376 1126',
      start: 0.42,
      end: 0.82,
      width: 0.95,
      opacity: 0.85,
      tone: 'accent',
    },
    // Woven nest on cornice
    {
      d: 'M 526 1098 Q 590 1134 656 1098 Q 644 1126 590 1126 Q 538 1126 526 1098 Z',
      start: 0.35,
      end: 0.78,
      width: 1.25,
      opacity: 0.92,
      tone: 'accent',
    },
    {
      d: 'M 540 1106 Q 590 1120 642 1106 M 552 1114 Q 590 1125 630 1114 M 560 1098 Q 590 1110 622 1098',
      start: 0.44,
      end: 0.86,
      width: 0.8,
      opacity: 0.68,
      tone: 'primary',
    },
    // Swallow flight arc & graceful swallow silhouette
    {
      d: 'M 835 895 Q 740 946 644 1020',
      start: 0.28,
      end: 0.74,
      width: 0.65,
      opacity: 0.36,
      tone: 'primary',
      dashed: true,
      wing: true,
    },
    {
      d: 'M 674 994 C 694 984, 718 982, 732 992 L 776 978 L 746 1002 L 772 1018 L 724 1006 C 708 1014, 686 1008, 668 998 L 658 996 Z',
      start: 0.42,
      end: 0.88,
      width: 1.3,
      opacity: 0.96,
      tone: 'accent',
      wing: true,
    },
    {
      d: 'M 704 986 C 720 950, 750 926, 776 920 C 760 948, 742 968, 722 986 M 706 1006 C 722 1024, 744 1036, 762 1038 C 746 1024, 730 1012, 720 1002',
      start: 0.48,
      end: 0.92,
      width: 1.15,
      opacity: 0.9,
      tone: 'accent',
      wing: true,
    },
  ],

  sacred_altar: [
    // Tall sanctuary vaulted archway
    {
      d: 'M 196 1300 L 196 1010 A 254 254 0 0 1 704 1010 L 704 1300',
      start: 0.04,
      end: 0.56,
      width: 1.25,
      opacity: 0.8,
      tone: 'primary',
    },
    {
      d: 'M 224 1300 L 224 1016 A 226 226 0 0 1 676 1016 L 676 1300',
      start: 0.1,
      end: 0.62,
      width: 0.85,
      opacity: 0.5,
      tone: 'primary',
    },
    // Courtyard steps
    {
      d: 'M 110 1300 L 790 1300 M 170 1276 L 730 1276 M 280 1252 L 620 1252',
      start: 0.12,
      end: 0.58,
      width: 1.05,
      opacity: 0.82,
      tone: 'primary',
    },
    // Sacred four-horned stone altar
    {
      d: 'M 352 1252 L 360 1126 L 540 1126 L 548 1252 M 340 1126 L 560 1126 L 560 1106 L 340 1106 Z',
      start: 0.18,
      end: 0.65,
      width: 1.4,
      opacity: 0.95,
      tone: 'accent',
    },
    {
      d: 'M 340 1106 Q 335 1082 354 1090 Q 360 1098 362 1106 M 560 1106 Q 565 1082 546 1090 Q 540 1098 538 1106',
      start: 0.28,
      end: 0.72,
      width: 1.3,
      opacity: 0.92,
      tone: 'accent',
    },
    {
      d: 'M 356 1168 L 544 1168 M 354 1210 L 546 1210 M 450 1126 L 450 1168 M 404 1168 L 404 1210 M 496 1168 L 496 1210 M 450 1210 L 450 1252',
      start: 0.34,
      end: 0.78,
      width: 0.8,
      opacity: 0.58,
      tone: 'primary',
    },
    // Rising incense ribbons
    {
      d: 'M 450 1098 C 428 1054, 476 1012, 444 966 C 418 926, 472 890, 450 840',
      start: 0.38,
      end: 0.88,
      width: 1.05,
      opacity: 0.8,
      tone: 'accent',
      incense: true,
    },
    {
      d: 'M 432 1098 C 448 1060, 418 1024, 436 986 C 454 950, 424 916, 440 878',
      start: 0.44,
      end: 0.92,
      width: 0.75,
      opacity: 0.5,
      tone: 'primary',
      incense: true,
    },
    {
      d: 'M 468 1098 C 452 1062, 482 1024, 464 986 C 446 952, 474 918, 460 882',
      start: 0.46,
      end: 0.94,
      width: 0.75,
      opacity: 0.5,
      tone: 'primary',
      incense: true,
    },
    // Sheltered swallow's nest on archway ledge
    {
      d: 'M 636 1036 L 696 1036 M 644 1036 Q 668 1056 692 1036 M 648 1034 C 652 1022, 666 1022, 672 1034',
      start: 0.48,
      end: 0.94,
      width: 1.0,
      opacity: 0.84,
      tone: 'accent',
    },
  ],

  shepherd_pastures: [
    // Soft rolling pastures
    {
      d: 'M 30 1120 Q 220 1040 440 1096 Q 660 1152 870 1062',
      start: 0.06,
      end: 0.55,
      width: 1.1,
      opacity: 0.7,
      tone: 'muted',
    },
    {
      d: 'M 30 1235 Q 250 1170 470 1218 Q 680 1264 870 1185',
      start: 0.14,
      end: 0.65,
      width: 1.25,
      opacity: 0.85,
      tone: 'primary',
    },
    // Winding still stream
    {
      d: 'M 140 1380 C 260 1310, 420 1320, 460 1255 C 500 1190, 390 1165, 515 1110',
      start: 0.22,
      end: 0.75,
      width: 1.25,
      opacity: 0.85,
      tone: 'accent',
    },
    {
      d: 'M 200 1380 C 315 1316, 465 1324, 502 1260 C 536 1200, 434 1172, 540 1115',
      start: 0.28,
      end: 0.8,
      width: 0.85,
      opacity: 0.52,
      tone: 'primary',
    },
    // Shepherd's staff resting by stone
    {
      d: 'M 642 1220 L 664 985 C 668 948, 718 952, 714 988 C 712 1006, 694 1012, 686 998',
      start: 0.3,
      end: 0.78,
      width: 1.45,
      opacity: 0.94,
      tone: 'accent',
    },
    // Meadow stone & grass tufts
    {
      d: 'M 588 1226 Q 630 1196 688 1226 Z M 220 1204 Q 214 1176 208 1166 M 220 1204 Q 228 1174 236 1164 M 220 1204 L 220 1158',
      start: 0.38,
      end: 0.86,
      width: 0.95,
      opacity: 0.75,
      tone: 'primary',
      sway: true,
    },
    // Water shimmer
    {
      d: 'M 335 1296 L 415 1296 M 360 1316 L 400 1316',
      start: 0.45,
      end: 0.9,
      width: 0.75,
      opacity: 0.48,
      tone: 'accent',
      water: true,
    },
  ],

  olive_grove: [
    // Hillside terrace lines
    {
      d: 'M 40 1255 Q 280 1208 450 1228 Q 640 1248 860 1212',
      start: 0.06,
      end: 0.52,
      width: 1.1,
      opacity: 0.78,
      tone: 'primary',
    },
    {
      d: 'M 80 1310 Q 450 1280 820 1310',
      start: 0.14,
      end: 0.6,
      width: 0.8,
      opacity: 0.45,
      tone: 'muted',
    },
    // Gnarled ancient olive trunk & roots
    {
      d: 'M 380 1246 C 405 1190, 412 1120, 404 1046 C 396 986, 350 950, 290 924 M 486 1246 C 464 1190, 458 1120, 470 1052 C 482 992, 534 956, 598 928',
      start: 0.18,
      end: 0.7,
      width: 1.4,
      opacity: 0.94,
      tone: 'accent',
    },
    {
      d: 'M 432 1220 C 436 1140, 434 1068, 442 996 C 446 958, 444 926, 446 894',
      start: 0.26,
      end: 0.72,
      width: 1.0,
      opacity: 0.75,
      tone: 'primary',
    },
    // Canopy cloud contours
    {
      d: 'M 192 940 Q 250 854 358 878 Q 446 814 544 872 Q 648 852 706 936 Q 674 996 588 982 Q 452 1012 318 982 Q 224 996 192 940 Z',
      start: 0.34,
      end: 0.86,
      width: 1.1,
      opacity: 0.82,
      tone: 'primary',
      sway: true,
    },
    {
      d: 'M 264 934 Q 348 906 438 928 Q 528 902 628 934',
      start: 0.46,
      end: 0.92,
      width: 0.8,
      opacity: 0.55,
      tone: 'accent',
      sway: true,
    },
  ],

  eagle_soaring: [
    // Steep mountain crags below
    {
      d: 'M 30 1320 L 185 1138 L 312 1236 L 460 1076 L 610 1224 L 745 1118 L 875 1300',
      start: 0.06,
      end: 0.58,
      width: 1.2,
      opacity: 0.82,
      tone: 'primary',
    },
    {
      d: 'M 185 1138 L 222 1246 M 460 1076 L 432 1218 M 745 1118 L 714 1238',
      start: 0.2,
      end: 0.68,
      width: 0.8,
      opacity: 0.48,
      tone: 'muted',
    },
    // Thermal wind curves
    {
      d: 'M 220 1018 Q 340 976 470 988 Q 590 998 690 946',
      start: 0.24,
      end: 0.74,
      width: 0.75,
      opacity: 0.45,
      tone: 'primary',
      dashed: true,
    },
    // Soaring eagle in fine-ink elevation
    {
      d: 'M 306 894 C 362 868, 412 872, 448 898 C 484 872, 536 868, 594 894 C 546 904, 502 912, 470 924 L 456 968 L 440 968 L 428 924 C 396 912, 354 904, 306 894 Z',
      start: 0.34,
      end: 0.88,
      width: 1.45,
      opacity: 0.96,
      tone: 'accent',
      wing: true,
    },
    {
      d: 'M 448 898 C 446 880, 456 868, 464 874 L 474 878 L 462 884',
      start: 0.46,
      end: 0.92,
      width: 1.1,
      opacity: 0.9,
      tone: 'accent',
      wing: true,
    },
  ],

  still_waters: [
    // Distant quiet shore & low hills
    {
      d: 'M 40 1086 Q 230 1038 450 1068 Q 670 1094 860 1052',
      start: 0.06,
      end: 0.52,
      width: 1.0,
      opacity: 0.62,
      tone: 'muted',
    },
    // Horizon shoreline
    {
      d: 'M 55 1126 L 845 1126',
      start: 0.14,
      end: 0.58,
      width: 1.15,
      opacity: 0.84,
      tone: 'primary',
    },
    // Stepped stone landing at water's edge
    {
      d: 'M 340 1126 L 560 1126 L 574 1146 L 326 1146 Z M 356 1106 L 544 1106 L 544 1126 L 356 1126 Z',
      start: 0.22,
      end: 0.68,
      width: 1.15,
      opacity: 0.86,
      tone: 'accent',
    },
    // Concentric still water ripples
    {
      d: 'M 210 1206 Q 450 1236 690 1206 M 270 1248 Q 450 1272 630 1248 M 330 1288 Q 450 1306 570 1288 M 385 1326 Q 450 1338 515 1326',
      start: 0.3,
      end: 0.86,
      width: 0.95,
      opacity: 0.65,
      tone: 'accent',
      water: true,
    },
    // Slender reeds on left and right banks
    {
      d: 'M 120 1280 Q 112 1190 126 1110 M 138 1284 Q 144 1200 134 1136 M 772 1280 Q 780 1190 766 1112 M 754 1284 Q 748 1204 758 1140',
      start: 0.38,
      end: 0.9,
      width: 1.0,
      opacity: 0.72,
      tone: 'primary',
      sway: true,
    },
  ],

  stormy_sea_boat: [
    // Rolling sea swells
    {
      d: 'M 25 1170 Q 150 1110 290 1166 Q 430 1222 570 1152 Q 710 1094 875 1168',
      start: 0.05,
      end: 0.55,
      width: 1.2,
      opacity: 0.8,
      tone: 'primary',
      water: true,
    },
    {
      d: 'M 25 1245 Q 175 1195 330 1244 Q 490 1294 650 1236 Q 775 1192 875 1242',
      start: 0.14,
      end: 0.65,
      width: 1.0,
      opacity: 0.65,
      tone: 'muted',
      water: true,
    },
    // Wooden Galilean fishing boat hull & mast
    {
      d: 'M 290 1135 Q 450 1202 620 1126 L 585 1178 Q 450 1222 325 1178 Z',
      start: 0.22,
      end: 0.72,
      width: 1.4,
      opacity: 0.94,
      tone: 'accent',
    },
    {
      d: 'M 448 1146 L 448 920 M 448 946 L 560 982 Q 528 1068 448 1118',
      start: 0.3,
      end: 0.8,
      width: 1.25,
      opacity: 0.9,
      tone: 'accent',
      sway: true,
    },
    // Calming horizon ray
    {
      d: 'M 60 1310 Q 450 1326 840 1310',
      start: 0.4,
      end: 0.9,
      width: 0.85,
      opacity: 0.45,
      tone: 'primary',
      water: true,
    },
  ],

  lantern_path: [
    // Winding night footpath
    {
      d: 'M 250 1380 C 330 1290, 410 1245, 450 1168 C 480 1110, 440 1058, 495 1005',
      start: 0.08,
      end: 0.65,
      width: 1.25,
      opacity: 0.85,
      tone: 'primary',
    },
    {
      d: 'M 320 1380 C 390 1296, 455 1252, 492 1174 C 520 1116, 480 1064, 522 1010',
      start: 0.14,
      end: 0.7,
      width: 0.85,
      opacity: 0.55,
      tone: 'muted',
    },
    // Ancient clay oil lamp on stone plinth
    {
      d: 'M 365 1140 C 385 1116, 455 1116, 492 1142 Q 465 1170 400 1170 Q 370 1164 365 1140 Z M 348 1140 Q 362 1116 378 1140',
      start: 0.24,
      end: 0.76,
      width: 1.35,
      opacity: 0.94,
      tone: 'accent',
    },
    // Gentle flame & radiance arcs
    {
      d: 'M 492 1138 Q 505 1106 496 1084 Q 480 1108 492 1138 Z',
      start: 0.34,
      end: 0.82,
      width: 1.25,
      opacity: 0.96,
      tone: 'accent',
      incense: true,
    },
    {
      d: 'M 436 1094 A 62 62 0 0 1 552 1094 M 404 1076 A 94 94 0 0 1 584 1076',
      start: 0.42,
      end: 0.9,
      width: 0.75,
      opacity: 0.52,
      tone: 'accent',
      dashed: true,
    },
  ],

  yoke_and_rest: [
    // Quiet meadow horizon
    {
      d: 'M 40 1250 Q 260 1196 450 1226 Q 660 1252 860 1205',
      start: 0.06,
      end: 0.56,
      width: 1.1,
      opacity: 0.72,
      tone: 'primary',
    },
    // Carved wooden yoke resting gently on earth
    {
      d: 'M 210 1142 Q 330 1078 450 1118 Q 570 1078 690 1142 L 682 1176 Q 570 1118 450 1152 Q 330 1118 218 1176 Z',
      start: 0.18,
      end: 0.74,
      width: 1.4,
      opacity: 0.94,
      tone: 'accent',
    },
    {
      d: 'M 280 1158 Q 272 1226 322 1226 Q 368 1226 360 1146 M 540 1146 Q 532 1226 580 1226 Q 628 1226 620 1158',
      start: 0.3,
      end: 0.82,
      width: 1.15,
      opacity: 0.82,
      tone: 'primary',
    },
    // Wild meadow grass tufts
    {
      d: 'M 150 1234 Q 142 1192 134 1176 M 150 1234 L 152 1170 M 748 1222 Q 740 1184 734 1168 M 748 1222 Q 758 1184 766 1172',
      start: 0.4,
      end: 0.9,
      width: 0.95,
      opacity: 0.7,
      tone: 'primary',
      sway: true,
    },
  ],

  cross_dawn: [
    // Hilltop crest
    {
      d: 'M 40 1310 Q 250 1170 450 1154 Q 650 1170 860 1310',
      start: 0.06,
      end: 0.56,
      width: 1.2,
      opacity: 0.82,
      tone: 'primary',
    },
    // Simple hand-inked cross on hill
    {
      d: 'M 450 1156 L 450 860 M 356 958 L 544 958',
      start: 0.18,
      end: 0.68,
      width: 1.5,
      opacity: 0.96,
      tone: 'accent',
    },
    // Dawn concentric arcs behind crest
    {
      d: 'M 270 1165 A 180 180 0 0 1 630 1165 M 200 1185 A 250 250 0 0 1 700 1185',
      start: 0.3,
      end: 0.86,
      width: 0.85,
      opacity: 0.52,
      tone: 'accent',
      dashed: true,
    },
  ],

  vine_and_branches: [
    // Trellis & gnarled vine stock
    {
      d: 'M 120 1270 L 780 1270 M 446 1270 C 430 1190, 466 1118, 444 1030 C 430 976, 464 934, 450 890',
      start: 0.08,
      end: 0.6,
      width: 1.4,
      opacity: 0.92,
      tone: 'accent',
    },
    // Spreading branches left & right
    {
      d: 'M 446 1085 Q 330 1052 210 1088 Q 160 1102 124 1080 M 452 1034 Q 570 996 686 1036 Q 740 1052 778 1024',
      start: 0.2,
      end: 0.74,
      width: 1.15,
      opacity: 0.85,
      tone: 'primary',
      sway: true,
    },
    // Vine tendrils & grape clusters
    {
      d: 'M 250 1076 Q 254 1110 240 1126 M 242 1126 A 8 8 0 1 0 258 1126 A 8 8 0 1 0 242 1126 M 258 1126 A 8 8 0 1 0 274 1126 A 8 8 0 1 0 258 1126 M 250 1142 A 8 8 0 1 0 266 1142 A 8 8 0 1 0 250 1142',
      start: 0.34,
      end: 0.86,
      width: 1.0,
      opacity: 0.85,
      tone: 'accent',
      sway: true,
    },
    {
      d: 'M 636 1024 Q 632 1060 644 1078 M 628 1078 A 8 8 0 1 0 644 1078 A 8 8 0 1 0 628 1078 M 644 1078 A 8 8 0 1 0 660 1078 A 8 8 0 1 0 644 1078 M 636 1094 A 8 8 0 1 0 652 1094 A 8 8 0 1 0 636 1094',
      start: 0.4,
      end: 0.9,
      width: 1.0,
      opacity: 0.85,
      tone: 'accent',
      sway: true,
    },
  ],

  wheat_harvest: [
    // Field horizon
    {
      d: 'M 40 1280 Q 450 1236 860 1280',
      start: 0.06,
      end: 0.52,
      width: 1.1,
      opacity: 0.78,
      tone: 'primary',
    },
    // Swaying golden wheat stalks
    ...[250, 340, 430, 520, 610].map((x, idx) => ({
      d: `M ${x} 1270 Q ${x + (idx % 2 === 0 ? 18 : -16)} 1120 ${x + (idx % 2 === 0 ? 34 : -26)} 960 M ${x + (idx % 2 === 0 ? 34 : -26)} 960 Q ${x + 12} 996 ${x + 18} 1028 M ${x + (idx % 2 === 0 ? 34 : -26)} 978 Q ${x + 52} 1010 ${x + 40} 1044`,
      start: 0.16 + idx * 0.06,
      end: 0.72 + idx * 0.04,
      width: 1.15,
      opacity: 0.88,
      tone: (idx === 2 ? 'accent' : 'primary') as 'accent' | 'primary',
      sway: true,
    })),
  ],

  open_scroll_dove: [
    // Unrolled parchment scroll
    {
      d: 'M 210 1120 L 650 1120 C 680 1120, 690 1160, 660 1164 L 220 1164 C 190 1164, 180 1120, 210 1120 Z M 220 1164 L 220 1296 L 660 1296 L 660 1164 M 244 1312 C 216 1312, 206 1272, 236 1272 L 676 1272 C 706 1272, 696 1312, 668 1312 Z',
      start: 0.08,
      end: 0.65,
      width: 1.25,
      opacity: 0.9,
      tone: 'primary',
    },
    // Script lines inside scroll
    {
      d: 'M 284 1204 L 596 1204 M 284 1232 L 560 1232 M 284 1260 L 510 1260',
      start: 0.24,
      end: 0.74,
      width: 0.75,
      opacity: 0.45,
      tone: 'muted',
    },
    // Descending dove above scroll
    {
      d: 'M 330 980 C 378 948, 424 960, 450 994 C 478 960, 524 948, 572 980 C 534 1004, 494 1006, 466 1018 L 450 1058 L 434 1018 C 406 1006, 366 1004, 330 980 Z',
      start: 0.34,
      end: 0.88,
      width: 1.35,
      opacity: 0.95,
      tone: 'accent',
      wing: true,
    },
  ],

  shield_and_fortress: [
    // Fortress stone battlements behind
    {
      d: 'M 140 1280 L 140 1060 L 210 1060 L 210 1086 L 260 1086 L 260 1060 L 640 1060 L 640 1086 L 690 1086 L 690 1060 L 760 1060 L 760 1280 M 80 1280 L 820 1280',
      start: 0.08,
      end: 0.6,
      width: 1.15,
      opacity: 0.75,
      tone: 'primary',
    },
    // Heraldic shield foreground
    {
      d: 'M 330 960 L 570 960 L 570 1126 C 570 1216, 496 1272, 450 1298 C 404 1272, 330 1216, 330 1126 Z',
      start: 0.22,
      end: 0.78,
      width: 1.5,
      opacity: 0.96,
      tone: 'accent',
    },
    {
      d: 'M 352 982 L 548 982 L 548 1122 C 548 1196, 488 1244, 450 1268 C 412 1244, 352 1196, 352 1122 Z M 450 998 L 450 1242 M 374 1086 L 526 1086',
      start: 0.36,
      end: 0.9,
      width: 0.9,
      opacity: 0.65,
      tone: 'primary',
    },
  ],
};
