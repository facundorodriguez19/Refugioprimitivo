"use client";

import styles from "./mapa.module.css";

const GATEWAY_MIGRATION_LAYER = `
<g class="zone-item" data-zone-name="Delta (MMZ):mz"><title>Delta (MMZ)</title><path class="zone-shape" d="M 1725,1325 1812.5,1275 1902.5,1247.5 1922.5,1265 1925,1285 1915,1305 1830,1360 1742.5,1437.5 1737.5,1475 1770,1532.5 1887.5,1622.5 1910,1662.5 1900,1705 1900,1807.5 1872.5,1832.5 1837.5,1850 1802.5,1840 1795,1765 1762.5,1740 1700,1725 1635,1687.5 1597.5,1642.5 1565,1532.5 1562.5,1457.5 1725,1325" /></g>
<g class="zone-item" data-zone-name="East Jungle:mz"><title>East Jungle</title><polygon class="zone-shape" points="1892.5,1275 2077.5,1275 2077.5,1690 1892.5,1690 1892.5,1275" /></g>
<g class="zone-item" data-zone-name="Highlan:mz"><title>Highlan</title><polygon class="zone-shape" points="1215,1112.5 1330,1250 962.5,1500 857.5,1365 1215,1112.5" /></g>
<g class="zone-item" data-zone-name="Mudflats:mz"><title>Mudflats</title><ellipse class="zone-shape" cx="537.5" cy="1902.5" rx="162.5" ry="175" transform="rotate(5 537.5 1902.5)" /></g>
<g class="zone-item" data-zone-name="NE Cape:mz"><title>NE Cape</title><polygon class="zone-shape" points="2180,137.5 2552.5,137.5 2552.5,560 2180,560 2180,137.5" /></g>
<g class="zone-item" data-zone-name="North Lake (MMZ):mz"><title>North Lake (MMZ)</title><ellipse class="zone-shape" cx="2147.5" cy="622.5" rx="222.5" ry="212.5" transform="rotate(-35 2147.5 622.5)" /></g>
<g class="zone-item" data-zone-name="Northern Jungle:mz"><title>Northern Jungle</title><ellipse class="zone-shape" cx="1712.5" cy="677.5" rx="125" ry="162.5" transform="rotate(13 1712.5 677.5)" /></g>
<g class="zone-item" data-zone-name="South Plains (MMZ):mz"><title>South Plains (MMZ)</title><polygon class="zone-shape" points="337.5,2017.5 397.5,1985 462.5,1980 495,2035 517.5,2092.5 572.5,2122.5 635,2107.5 685,2147.5 725,2257.5 755,2392.5 715,2427.5 472.5,2277.5 402.5,2192.5 337.5,2082.5 337.5,2017.5" /></g>
<g class="zone-item" data-zone-name="Swamp:mz"><title>Swamp</title><polygon class="zone-shape" points="1187.5,2085 1612.5,2085 1612.5,2420 1187.5,2420 1187.5,2085" /></g>
<g class="zone-item" data-zone-name="Tide Beach:mz"><title>Tide Beach</title><ellipse class="zone-shape" cx="2387.5" cy="1417.5" rx="150" ry="150" transform="rotate(0 2387.5 1417.5)" /></g>
<g class="zone-item" data-zone-name="West Rail Access:mz"><title>West Rail Access</title><ellipse class="zone-shape" cx="695" cy="1595" rx="212.5" ry="212.5" transform="rotate(19 695 1595)" /></g>
`;

const GATEWAY_PATROL_LAYER = `
<g class="zone-item" data-zone-name="Center Jungle:pz"><title>Center Jungle</title><path class="zone-shape" d="M 1377.5,1257.5 1435,1257.5 1435,1382.5 1380,1382.5 1377.5,1257.5" /></g>
<g class="zone-item" data-zone-name="Delta:pz"><title>Delta</title><path class="zone-shape" d="M 1670,1505 1725,1502.5 1732.5,1597.5 1677.5,1600 1670,1505 M 1727.5,1570 1752.5,1535 1890,1622.5 1867.5,1657.5 1727.5,1570 M 1565,1465 1612.5,1462.5 1620,1592.5 1572.5,1595 1565,1465 M 1673.2,1382.3 A 35,62.5 46 0 0 1721.8,1432.7 A 35,62.5 46 0 0 1673.2,1382.3 Z M 1740,1715 A 37.5,37.5 0 0 0 1815,1715 A 37.5,37.5 0 0 0 1740,1715 Z" /></g>
<g class="zone-item" data-zone-name="Delta River:pz"><title>Delta River</title><path class="zone-shape" d="M 2015,1197.5 2057.5,1242.5 1987.5,1302.5 1945,1257.5 2015,1197.5" /></g>
<g class="zone-item" data-zone-name="East Coast:pz"><title>East Coast</title><path class="zone-shape" d="M 2542.5,1112.5 A 70,70 0 0 0 2682.5,1112.5 A 70,70 0 0 0 2542.5,1112.5 Z M 2457.5,1292.5 A 62.5,70 0 0 0 2582.5,1292.5 A 62.5,70 0 0 0 2457.5,1292.5 Z" /></g>
<g class="zone-item" data-zone-name="Fork Plains:pz"><title>Fork Plains</title><path class="zone-shape" d="M 1902.5,1015 2007.5,1015 2007.5,1115 1902.5,1115 1902.5,1015 M 1740,1220 1817.5,1220 1820,1342.5 1797.5,1352.5 1745,1357.5 1740,1220" /></g>
<g class="zone-item" data-zone-name="Highlands:pz"><title>Highlands</title><path class="zone-shape" d="M 1130,1062.5 1172.5,1112.5 1135,1145 1090,1092.5 1130,1062.5 M 1207.5,1110 A 37.5,37.5 0 0 0 1282.5,1110 A 37.5,37.5 0 0 0 1207.5,1110 Z M 900,1387.5 A 32.5,32.5 0 0 0 965,1387.5 A 32.5,32.5 0 0 0 900,1387.5 Z" /></g>
<g class="zone-item" data-zone-name="Mudflats:pz"><title>Mudflats</title><ellipse class="zone-shape" cx="525" cy="1882.5" rx="37.5" ry="37.5" transform="rotate(0 525 1882.5)" /></g>
<g class="zone-item" data-zone-name="NE Cape:pz"><title>NE Cape</title><path class="zone-shape" d="M 2352.5,230 2420,247.5 2357.5,482.5 2287.5,457.5 2352.5,230" /></g>
<g class="zone-item" data-zone-name="NE Cape-2:pz"><title>NE Cape-2</title><path class="zone-shape" d="M 2257.5,330 A 50,50 0 0 0 2357.5,330 A 50,50 0 0 0 2257.5,330 Z M 2350,437.5 A 55,55 0 0 0 2460,437.5 A 55,55 0 0 0 2350,437.5 Z" /></g>
<g class="zone-item" data-zone-name="North Plains:pz"><title>North Plains</title><path class="zone-shape" d="M 1855,442.5 1960,442.5 1962.5,522.5 1947.5,532.5 1855,532.5 1855,442.5 M 1960,372.5 A 30,30 0 0 0 2020,372.5 A 30,30 0 0 0 1960,372.5 Z M 2092.5,657.5 A 30,30 0 0 0 2152.5,657.5 A 30,30 0 0 0 2092.5,657.5 Z M 2140,732.5 A 30,30 0 0 0 2200,732.5 A 30,30 0 0 0 2140,732.5 Z" /></g>
<g class="zone-item" data-zone-name="Northern Jungle:pz"><title>Northern Jungle</title><path class="zone-shape" d="M 1527.5,645 1630,645 1630,740 1527.5,740 1527.5,645 M 1532.5,757.5 1635,757.5 1635,857.5 1532.5,857.5 1532.5,757.5" /></g>
<g class="zone-item" data-zone-name="Pits:pz"><title>Pits</title><path class="zone-shape" d="M 295,1972.5 A 50,50 0 0 0 395,1972.5 A 50,50 0 0 0 295,1972.5 Z M 352.5,2050 A 40,40 0 0 0 432.5,2050 A 40,40 0 0 0 352.5,2050 Z M 432.5,2105 A 40,40 0 0 0 512.5,2105 A 40,40 0 0 0 432.5,2105 Z M 557.5,2152.5 A 52.5,52.5 0 0 0 662.5,2152.5 A 52.5,52.5 0 0 0 557.5,2152.5 Z M 525,2237.5 A 40,40 0 0 0 605,2237.5 A 40,40 0 0 0 525,2237.5 Z M 647.5,2227.5 A 52.5,52.5 0 0 0 752.5,2227.5 A 52.5,52.5 0 0 0 647.5,2227.5 Z M 597.5,2390 A 40,40 0 0 0 677.5,2390 A 40,40 0 0 0 597.5,2390 Z M 607.5,2532.5 A 57.5,57.5 0 0 0 722.5,2532.5 A 57.5,57.5 0 0 0 607.5,2532.5 Z M 495,2387.5 A 45,35 0 0 0 585,2387.5 A 45,35 0 0 0 495,2387.5 Z M 292.5,2447.5 A 57.5,57.5 0 0 0 407.5,2447.5 A 57.5,57.5 0 0 0 292.5,2447.5 Z M 97.5,2317.5 A 57.5,57.5 0 0 0 212.5,2317.5 A 57.5,57.5 0 0 0 97.5,2317.5 Z" /></g>
<g class="zone-item" data-zone-name="Port hill:pz"><title>Port hill</title><ellipse class="zone-shape" cx="2362.5" cy="757.5" rx="27.5" ry="27.5" transform="rotate(0 2362.5 757.5)" /></g>
<g class="zone-item" data-zone-name="Radio Tower:pz"><title>Radio Tower</title><ellipse class="zone-shape" cx="2587.5" cy="1000" rx="40" ry="40" transform="rotate(0 2587.5 1000)" /></g>
<g class="zone-item" data-zone-name="Sandbank Bay:pz"><title>Sandbank Bay</title><path class="zone-shape" d="M 2207.5,1472.5 2347.5,1512.5 2337.5,1555 2197.5,1517.5 2207.5,1472.5 M 2092.5,1467.5 2140,1460 2162.5,1607.5 2115,1615 2092.5,1467.5 M 2105,1592.5 2147.5,1622.5 2060,1755 2017.5,1722.5 2105,1592.5" /></g>
<g class="zone-item" data-zone-name="South Plains:pz"><title>South Plains</title><path class="zone-shape" d="M 582.5,1900 A 50,50 0 0 0 682.5,1900 A 50,50 0 0 0 582.5,1900 Z M 722.5,2185 A 52.5,52.5 0 0 0 827.5,2185 A 52.5,52.5 0 0 0 722.5,2185 Z" /></g>
<g class="zone-item" data-zone-name="Southern Beach:pz"><title>Southern Beach</title><path class="zone-shape" d="M 1270,2352.5 1362.5,2440 1302.5,2497.5 1210,2410 1270,2352.5 M 1105,2380 1292.5,2525 1237.5,2590 1052.5,2440 1105,2380 M 967.5,2292.5 A 57.5,57.5 0 0 0 1082.5,2292.5 A 57.5,57.5 0 0 0 967.5,2292.5 Z" /></g>
<g class="zone-item" data-zone-name="Swamps:pz"><title>Swamps</title><path class="zone-shape" d="M 1575,1990 1665,1990 1665,2120 1572.5,2120 1572.5,1990 M 1362.5,2037.5 1447.5,2037.5 1447.5,2170 1362.5,2170 1362.5,2037.5 M 1160,2245 1290,2245 1290,2332.5 1160,2332.5 1160,2245" /></g>
<g class="zone-item" data-zone-name="Swamps-q:pz"><title>Swamps-q</title><path class="zone-shape" d="M 1215,2135 A 62.5,62.5 0 0 0 1340,2135 A 62.5,62.5 0 0 0 1215,2135 Z M 1357.5,2322.5 A 40,40 0 0 0 1437.5,2322.5 A 40,40 0 0 0 1357.5,2322.5 Z M 1475,2250 A 72.5,72.5 0 0 0 1620,2250 A 72.5,72.5 0 0 0 1475,2250 Z" /></g>
<g class="zone-item" data-zone-name="West Rail:pz"><title>West Rail</title><path class="zone-shape" d="M 300,1355 400,1355 400,1555 300,1555 300,1355 M 405,1580 A 50,50 0 0 0 505,1580 A 50,50 0 0 0 405,1580 Z M 495,1487.5 A 50,50 0 0 0 595,1487.5 A 50,50 0 0 0 495,1487.5 Z M 602.5,1582.5 A 40,40 0 0 0 682.5,1582.5 A 40,40 0 0 0 602.5,1582.5 Z M 655,1532.5 A 42.5,42.5 0 0 0 740,1532.5 A 42.5,42.5 0 0 0 655,1532.5 Z" /></g>
`;

const GATEWAY_SANCTUARY_LAYER = `
<g class="zone-item" data-zone-name="Delta side:sanc"><title>Delta side</title><ellipse class="zone-shape" cx="1832.5" cy="1472.5" rx="27.5" ry="27.5" transform="rotate(0 1832.5 1472.5)" /></g>
<g class="zone-item" data-zone-name="EastLake:sanc"><title>EastLake</title><ellipse class="zone-shape" cx="2352.5" cy="1085" rx="20" ry="27.5" transform="rotate(-9 2352.5 1085)" /></g>
<g class="zone-item" data-zone-name="Highland:sanc"><title>Highland</title><path class="zone-shape" d="M 815.6,1356.5 A 37.5,15 -10 0 0 889.4,1343.5 A 37.5,15 -10 0 0 815.6,1356.5 Z M 809,1413.6 A 25,15 -20 0 0 856,1396.4 A 25,15 -20 0 0 809,1413.6 Z" /></g>
<g class="zone-item" data-zone-name="Mudflats:sanc"><title>Mudflats</title><ellipse class="zone-shape" cx="440" cy="1945" rx="25" ry="20" transform="rotate(0 440 1945)" /></g>
<g class="zone-item" data-zone-name="South Plains:sanc"><title>South Plains</title><ellipse class="zone-shape" cx="822.5" cy="2090" rx="17.5" ry="25" transform="rotate(-20 822.5 2090)" /></g>
<g class="zone-item" data-zone-name="Swamp:sanc"><title>Swamp</title><ellipse class="zone-shape" cx="1332.5" cy="2222.5" rx="25" ry="20" transform="rotate(16 1332.5 2222.5)" /></g>
<g class="zone-item" data-zone-name="Verdant Forest:sanc"><title>Verdant Forest</title><ellipse class="zone-shape" cx="1690" cy="915" rx="20" ry="20" transform="rotate(0 1690 915)" /></g>
`;

const GATEWAY_VIEW_BOX = "0 0 2780 2790";

export const GATEWAY_ZONE_COUNTS = {
  migrations: 11,
  patrols: 20,
  sanctuaries: 7,
  total: 38,
};

export function GatewayMigrationLayer() {
  return (
    <svg
      className={`${styles.migrationLayer} ${styles.gatewayZoneLayer}`}
      viewBox={GATEWAY_VIEW_BOX}
      preserveAspectRatio="none"
      aria-label="Migraciones"
      dangerouslySetInnerHTML={{ __html: GATEWAY_MIGRATION_LAYER }}
    />
  );
}

export function GatewayPatrolLayer() {
  return (
    <svg
      className={`${styles.patrolLayer} ${styles.gatewayZoneLayer}`}
      viewBox={GATEWAY_VIEW_BOX}
      preserveAspectRatio="none"
      aria-label="Patrullas"
      dangerouslySetInnerHTML={{ __html: GATEWAY_PATROL_LAYER }}
    />
  );
}

export function GatewaySanctuaryLayer() {
  return (
    <svg
      className={`${styles.sanctuaryLayer} ${styles.gatewayZoneLayer}`}
      viewBox={GATEWAY_VIEW_BOX}
      preserveAspectRatio="none"
      aria-label="Santuarios"
      dangerouslySetInnerHTML={{ __html: GATEWAY_SANCTUARY_LAYER }}
    />
  );
}
