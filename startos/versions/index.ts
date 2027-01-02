import { VersionGraph } from '@start9labs/start-sdk'
import { current } from './current'
import { v_0_119_0_0 } from './v0.119.0_0'
import { v_0_146_0_0 } from './v0.146.0_0'
import { v_0_146_1_0 } from './v0.146.1_0'
import { v_0_152_0_0 } from './v0.152.0_0'
import { v_0_152_1_0 } from './v0.152.1_0'
import { v_0_152_2_0 } from './v0.152.2_0'
import { v_0_152_2_1 } from './v0.152.2_1'
import { v_0_160_0_0 } from './v0.160.0_0'
import { v_0_163_0_0 } from './v0.163.0_0'
import { v_0_163_2_0 } from './v0.163.2_0'
import { v_0_163_4_0 } from './v0.163.4_0'
import { v_0_163_5_0 } from './v0.163.5_0'
import { v_0_163_6_0 } from './v0.163.6_0'
import { v_0_163_7_0 } from './v0.163.7_0'

export const versionGraph = VersionGraph.of({
  current,
  other: [
    v_0_119_0_0,
    v_0_146_0_0,
    v_0_146_1_0,
    v_0_152_0_0,
    v_0_152_1_0,
    v_0_152_2_0,
    v_0_152_2_1,
    v_0_160_0_0,
    v_0_163_0_0,
    v_0_163_2_0,
    v_0_163_4_0,
    v_0_163_5_0,
    v_0_163_6_0,
    v_0_163_7_0,
  ],
})
