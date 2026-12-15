import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { TreeData, GrowthStage, TreeSpecies } from '../types';
import { STAGE_CONFIG } from '../constants';

// TreeGen currently ships its public JavaScript entry without TypeScript declarations.
// @ts-ignore
import { createTree, findSpecies } from 'threejs-tree-gen';

interface TreeGenRenderProps {
  tree: TreeData;
}

const TREEGEN_SEARCH: Record<TreeSpecies, string> = {
  [TreeSpecies.PINE]: 'pine',
  [TreeSpecies.MAPLE]: 'maple',
  [TreeSpecies.CHERRY]: 'cherry',
  [TreeSpecies.OAK]: 'oak',
};

function resolveTreeGenSpecies(species: TreeSpecies): string {
  const matches = findSpecies({ kind: 'tree', search: TREEGEN_SEARCH[species], sort: 'name' });
  return matches[0]?.name ?? 'English Oak';
}

export const TreeGenRender: React.FC<TreeGenRenderProps> = ({ tree }) => {
  const pot = STAGE_CONFIG[tree.stage];

  const generatedTree = useMemo(() => {
    const species = resolveTreeGenSpecies(tree.species);
    const stageHeight: Record<GrowthStage, number> = {
      [GrowthStage.SEED]: 0.15,
      [GrowthStage.SAPLING]: 1.35,
      [GrowthStage.ADULT]: 2.15,
      [GrowthStage.MASTER]: 2.65,
    };

    return createTree({
      species,
      seed: Math.max(1, Math.floor(tree.seedValue)),
      height: stageHeight[tree.stage],
      detail: 'balanced',
      habit: 'natural',
      // The values below bias the procedural specimen toward a compact
      // bonsai silhouette while retaining the species-specific recipe.
      radius: 0.22,
      bend: Math.min(0.9, 0.32 + tree.wiringState * 0.035),
      spread: 0.38,
      branches: 22 + Math.min(12, tree.pruningCount * 2),
      density: 0.9,
    }) as THREE.Group & { dispose?: () => void };
  }, [tree.species, tree.seedValue, tree.stage, tree.wiringState, tree.pruningCount]);

  useEffect(() => {
    return () => generatedTree.dispose?.();
  }, [generatedTree]);

  return (
    <group>
      <mesh position={[0, pot.potDepth / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[pot.potWidth / 2, (pot.potWidth / 2) * 0.7, pot.potDepth, 32]} />
        <meshStandardMaterial color={pot.potColor} roughness={0.7} />
      </mesh>

      <mesh position={[0, pot.potDepth - 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[(pot.potWidth / 2) * 0.9, 32]} />
        <meshStandardMaterial color="#3e2723" roughness={1} />
      </mesh>

      <primitive object={generatedTree} position={[0, pot.potDepth, 0]} />
    </group>
  );
};
