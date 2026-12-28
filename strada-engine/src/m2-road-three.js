import * as T from 'three'

/**
 * Convert a renderer-neutral M-2 mesh packet into disposable Three.js
 * geometries. Materials remain owned by the renderer so existing STRADA
 * surface/fidelity settings can be reused without coupling the survey layer.
 */
export function createM2RoadGeometries(packet){
  if(!packet?.positions?.length||!packet?.indices?.length)throw new TypeError('A populated M-2 road packet is required')
  const road=new T.BufferGeometry()
  road.setAttribute('position',new T.BufferAttribute(packet.positions,3))
  road.setAttribute('uv',new T.BufferAttribute(packet.uv,2))
  road.setAttribute('tone',new T.Float32BufferAttribute(new Float32Array(packet.positions.length),3))
  road.setIndex(new T.BufferAttribute(packet.indices,1))
  road.computeVertexNormals()
  road.computeBoundingSphere()

  let paint=null
  if(packet.paintPositions?.length&&packet.paintIndices?.length){
    paint=new T.BufferGeometry()
    paint.setAttribute('position',new T.BufferAttribute(packet.paintPositions,3))
    paint.setAttribute('uv',new T.BufferAttribute(packet.paintUv,2))
    paint.setAttribute('tone',new T.Float32BufferAttribute(new Float32Array(packet.paintPositions.length),3))
    paint.setIndex(new T.BufferAttribute(packet.paintIndices,1))
    paint.computeVertexNormals()
    paint.computeBoundingSphere()
  }
  return {road,paint}
}
