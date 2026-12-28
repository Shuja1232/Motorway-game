import {M2_SURVEY_LENGTH,sampleM2} from './m2-route.js'

export const M2_ROAD_STEP=10
export const M2_LANE_WIDTH=3.75
export const M2_SHOULDER_WIDTH=1.5
export const M2_LANES=3

function vertex(out,p){out.push(p.x,p.y,p.z)}
function quad(indices,a,b,c,d){indices.push(a,b,c,b,d,c)}
function pointAt(station,offset,carriageway){
  const p=sampleM2(station,carriageway)
  // Right-hand perpendicular to the forward tangent in the X/Z ground plane.
  const rightX=-p.direction.z,rightZ=p.direction.x
  return {x:p.x+rightX*offset,y:p.y,z:p.z+rightZ*offset}
}

/**
 * Build a surveyed, independently aligned M-2 carriageway as a metre-scale
 * mesh packet. The outer shoulders and three 3.75 m lanes share one continuous
 * surface; lane/edge paint is returned separately for material control.
 */
export function buildM2Road(carriageway=0,step=M2_ROAD_STEP,startStation=0,endStation=M2_SURVEY_LENGTH,includePaint=true){
  if(!Number.isInteger(carriageway)||carriageway<0||carriageway>1)throw new RangeError('Unknown M-2 carriageway')
  if(!Number.isFinite(step)||step<2||step>50)throw new RangeError('Road sample step must be between 2 and 50 metres')
  if(!Number.isFinite(startStation)||!Number.isFinite(endStation)||startStation<0||endStation>M2_SURVEY_LENGTH||endStation<=startStation)throw new RangeError('Road chunk stations must be within the surveyed route')
  const stations=[startStation]
  for(let d=startStation+step;d<endStation;d+=step)stations.push(d)
  if(stations.at(-1)!==endStation)stations.push(endStation)
  const half=M2_LANES*M2_LANE_WIDTH/2+M2_SHOULDER_WIDTH
  const offsets=[-half,-M2_LANES*M2_LANE_WIDTH/2,-M2_LANE_WIDTH/2,M2_LANE_WIDTH/2,M2_LANES*M2_LANE_WIDTH/2,half]
  const positions=[],uv=[],indices=[]
  for(let row=0;row<stations.length;row++){
    const d=stations[row]
    for(const offset of offsets){
      vertex(positions,pointAt(d,offset,carriageway))
      uv.push(offset,d)
    }
  }
  for(let row=0;row<stations.length-1;row++){
    for(let col=0;col<offsets.length-1;col++){
      const a=row*offsets.length+col
      quad(indices,a,a+1,a+offsets.length,a+offsets.length+1)
    }
  }
  const paintPositions=[],paintUv=[],paintIndices=[]
  // Continuous edge lines and dashed lane dividers (6 m paint / 12 m gap).
  const paintLines=[
    {offset:-M2_LANES*M2_LANE_WIDTH/2,dashed:false},
    {offset:-M2_LANE_WIDTH/2,dashed:true},
    {offset:M2_LANE_WIDTH/2,dashed:true},
    {offset:M2_LANES*M2_LANE_WIDTH/2,dashed:false}
  ]
  if(includePaint)for(const {offset,dashed} of paintLines){
    for(let d=startStation;d<endStation;d+=2){
      if(!dashed||d%18<6){
        const p=pointAt(Math.max(startStation,d),offset,carriageway),q=pointAt(Math.min(endStation,d+2),offset,carriageway)
        const base=paintPositions.length/3
        for(const [station,u] of [[Math.max(startStation,d),-.055],[Math.max(startStation,d),.055],[Math.min(endStation,d+2),-.055],[Math.min(endStation,d+2),.055]]){
          const v=pointAt(station,offset+u,carriageway)
          paintPositions.push(v.x,v.y+.012,v.z);paintUv.push(u,d)
        }
        paintIndices.push(base,base+1,base+2,base+1,base+3,base+2)
      }
    }
  }
  return {
    carriageway, surveyed:true, startStation, endStation, lengthMetres:endStation-startStation, sampleStep:step,
    stations, positions:new Float32Array(positions),uv:new Float32Array(uv),indices:new Uint32Array(indices),
    paintPositions:new Float32Array(paintPositions),paintUv:new Float32Array(paintUv),paintIndices:new Uint32Array(paintIndices),
    vertexCount:positions.length/3,triangleCount:indices.length/3
  }
}

export function buildM2RoadPair(step=M2_ROAD_STEP,startStation=0,endStation=M2_SURVEY_LENGTH,includePaint=true){
  return [buildM2Road(0,step,startStation,endStation,includePaint),buildM2Road(1,step,startStation,endStation,includePaint)]
}

/** Build just one streamed 80 m STRADA chunk (or another requested interval). */
export function buildM2RoadChunk(carriageway,startStation,endStation,step=M2_ROAD_STEP,includePaint=true){
  return buildM2Road(carriageway,step,startStation,endStation,includePaint)
}
