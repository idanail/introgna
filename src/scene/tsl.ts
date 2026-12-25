import { attribute, vec3 } from 'three/tsl'
export { attribute, vec3 }
/** Per-block colour, animated from JavaScript. */
export const instanceColor = () => vec3(attribute('tint', 'vec3') as unknown as ReturnType<typeof vec3>)
