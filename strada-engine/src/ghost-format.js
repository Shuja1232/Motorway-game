/**
 * The original 16-bit ghost header stores route length directly in metres,
 * and its 24-bit distance field stores centimetres. Pakistan's 350 km route
 * uses a 10 m route tag and 3 cm distance units while keeping the record
 * footprint unchanged.
 */
export function ghostFormat(length,extended=false){
  if(!Number.isFinite(length)||length<=0)throw new RangeError('Ghost route length must be positive')
  const distanceScale=extended?100/3:100
  const tolerance=1/distanceScale
  return {
    routeTag:extended?Math.round(length/10):length,
    distanceScale,
    tolerance,
    encodeDistance(distance){return Math.round(Math.max(0,Math.min(length,distance))*distanceScale)},
    decodeDistance(units){return units/distanceScale},
    validDistance(distance){return distance<=length+tolerance},
    complete(distance){return Math.abs(distance-length)<=tolerance}
  }
}
