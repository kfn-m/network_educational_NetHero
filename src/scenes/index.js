import { lazy } from 'react';

// كل مشهد يُحمَّل كسولًا عند وصول فصله، ما يُبقي الحزمة الأولية أخف.
export const scenes = {
  'what-is-network': lazy(() => import('./NetworkIntro.jsx')),
  components: lazy(() => import('./NetworkComponents.jsx')),
  topologies: lazy(() => import('./NetworkTopologies.jsx')),
  'by-distance': lazy(() => import('./NetworkByDistance.jsx')),
  'by-role': lazy(() => import('./NetworkRoles.jsx')),
  ports: lazy(() => import('./NetworkPorts.jsx')),
  ip: lazy(() => import('./NetworkAddressing.jsx')),
  mac: lazy(() => import('./NetworkMac.jsx')),
  osi: lazy(() => import('./NetworkOsi.jsx')),
  'tcp-ip': lazy(() => import('./NetworkTcpIp.jsx')),
  dhcp: lazy(() => import('./NetworkDhcp.jsx')),
  dns: lazy(() => import('./NetworkDns.jsx')),
};
