import { kontura } from './kontura.js';

onmessage = ({ data: { px, W, H } }) => postMessage(kontura(px, W, H));
