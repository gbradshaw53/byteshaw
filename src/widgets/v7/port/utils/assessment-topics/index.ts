/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TopicPool } from './types';
import { PYTHON_POOL } from './python';
import { BINARY_POOL } from './binary';
import { CYBERSECURITY_POOL } from './cybersecurity';
import { NETWORKS_POOL } from './networks';
import { HARDWARE_POOL } from './hardware';
import { GENERAL_POOL } from './general';
import { SCRATCH_POOL } from './scratch';
import { COMPUTATIONAL_THINKING_POOL } from './computational_thinking';
import { DATABASES_POOL } from './databases';
import { LOGIC_POOL } from './logic';

export type { TopicPool };

export const TOPIC_POOLS: Record<string, TopicPool> = {
  python: PYTHON_POOL,
  binary: BINARY_POOL,
  cybersecurity: CYBERSECURITY_POOL,
  networks: NETWORKS_POOL,
  hardware: HARDWARE_POOL,
  general: GENERAL_POOL,
  scratch: SCRATCH_POOL,
  computational_thinking: COMPUTATIONAL_THINKING_POOL,
  databases: DATABASES_POOL,
  logic: LOGIC_POOL,
};
