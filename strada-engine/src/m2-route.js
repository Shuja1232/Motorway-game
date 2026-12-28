import routeData from '../data/pakistan/m2-route-lines.json' with {type:'json'}
import elevationData from '../data/pakistan/m2-elevation.json' with {type:'json'}

// Survey data is deliberately kept separate from STRADA's original Italian route.
// Coordinates are metres relative to the Lahore survey origin; Three.js uses -north
// for forward world Z so the route can be consumed without changing the source survey.
export const M2_CARRIAGEWAYS=routeData.carriageways
export const M2_SURVEY_LENGTH=Math.min(...M2_CARRIAGEWAYS.map(line=>line.lengthMetres),elevationData.coverageMetres)
export const M2_SURVEY_SOURCE=routeData.source
export const M2_ELEVATION_SOURCE=elevationData.source

function interpolate(points,station){
  const d=Math.max(points[0][0],Math.min(points.at(-1)[0],station))
  let lo=0,hi=points.length-1
  while(lo+1<hi){
    const mid=(lo+hi)>>1
    if(points[mid][0]<=d)lo=mid
    else hi=mid
  }
  const a=points[lo],b=points[hi]
  const f=b[0]===a[0]?0:(d-a[0])/(b[0]-a[0])
  return {a,b,f,chainage:d}
}
function lerp(a,b,f){return a+(b-a)*f}
function sampleLine(points,station){
  const {a,b,f,chainage}=interpolate(points,station)
  return {
    chainage,
    east:lerp(a[1],b[1],f),
    north:lerp(a[2],b[2],f),
    latitude:lerp(a[3],b[3],f),
    longitude:lerp(a[4],b[4],f)
  }
}
function sampleElevation(station){
  const {a,b,f}=interpolate(elevationData.points,station)
  return lerp(a[1],b[1],f)
}

/** Sample one surveyed carriageway at a metre chainage from its Lahore end. */
export function sampleM2(station,carriageway=0){
  if(!Number.isFinite(station))throw new TypeError('M-2 chainage must be a finite number')
  if(!Number.isInteger(carriageway)||!M2_CARRIAGEWAYS[carriageway])throw new RangeError('Unknown M-2 carriageway')
  const line=M2_CARRIAGEWAYS[carriageway]
  const p=sampleLine(line.points,Math.max(0,Math.min(M2_SURVEY_LENGTH,station)))
  const before=sampleLine(line.points,Math.max(0,p.chainage-5))
  const after=sampleLine(line.points,Math.min(M2_SURVEY_LENGTH,p.chainage+5))
  const dx=after.east-before.east,dz=-(after.north-before.north)
  const length=Math.hypot(dx,dz)||1
  const heading=Math.atan2(dx,-dz)
  return {
    ...p,
    x:p.east,
    y:sampleElevation(p.chainage),
    z:-p.north,
    heading,
    direction:{x:dx/length,z:dz/length},
    carriageway,
    surveyed:true
  }
}

/** Return both independently surveyed carriageway samples at one station. */
export function sampleM2Pair(station){
  return [sampleM2(station,0),sampleM2(station,1)]
}


/**
 * Sample a carriageway in the driver's direction of travel. OSM chainage is
 * normalized Lahore-to-Islamabad for both carriageways; the reverse journey
 * therefore samples the same surveyed line backwards and flips its tangent.
 */
export function sampleM2Travel(distance,carriageway=0,travelDirection='lahore-islamabad'){
  if(!Number.isFinite(distance))throw new TypeError('M-2 travel distance must be finite')
  if(travelDirection!=='lahore-islamabad'&&travelDirection!=='islamabad-lahore'){
    throw new RangeError('Unknown M-2 travel direction')
  }
  const reverse=travelDirection==='islamabad-lahore'
  const surveyChainage=reverse?M2_SURVEY_LENGTH-distance:distance
  const p=sampleM2(surveyChainage,carriageway)
  if(!reverse)return {...p,travelDistance:Math.max(0,Math.min(M2_SURVEY_LENGTH,distance)),surveyChainage:p.chainage,travelDirection}
  const direction={x:-p.direction.x,z:-p.direction.z}
  return {
    ...p,
    heading:Math.atan2(direction.x,-direction.z),
    direction,
    travelDistance:Math.max(0,Math.min(M2_SURVEY_LENGTH,distance)),
    surveyChainage:p.chainage,
    travelDirection
  }
}
