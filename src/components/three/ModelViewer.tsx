import { useRef, useEffect } from 'react';
import { useLoader, useFrame, type ThreeEvent } from '@react-three/fiber';
import { GLTFLoader } from 'three-stdlib';
import * as THREE from 'three';
import type { Model3DInfo } from '@/types';
import { useViewerStore } from '@/store/viewerStore';

interface ModelViewerProps {
    models: Model3DInfo[];
    assemblyProgress: number;
    interactive?: boolean;
}

export const ModelViewer = ({ models, assemblyProgress, interactive = false }: ModelViewerProps) => {
    const groupRef = useRef<THREE.Group>(null);
    const selectedPartId = useViewerStore((state) => state.selectedPartId);
    const hiddenPartIds = useViewerStore((state) => state.hiddenPartIds);
    const setSelectedPartId = useViewerStore((state) => state.setSelectedPartId);

    // 초기 위치(position)와 분해 방향(direction), 분해 거리 저장
    const initialTransforms = useRef<{
        [key: number]: {
            position: THREE.Vector3;
            direction: THREE.Vector3;
            distance: number;
        };
    }>({});

    const gltfs = useLoader(GLTFLoader, models.map((model) => model.modelUrl));

    useEffect(() => {
        const group = groupRef.current;
        if (!group) return;

        group.clear();
        group.position.set(0, 0, 0);
        group.scale.set(1, 1, 1);
        initialTransforms.current = {};

        // 1. 모델 배치 및 독립 머티리얼 복제
        models.forEach((model, index) => {
            const gltf = gltfs[index];
            if (!gltf) return;

            const object = gltf.scene.clone(true);

            // 부품별 하이라이트/투명도 제어를 위해 머티리얼 독립 복제
            object.traverse((child) => {
                if ((child as THREE.Mesh).isMesh) {
                    const mesh = child as THREE.Mesh;
                    if (Array.isArray(mesh.material)) {
                        mesh.material = mesh.material.map((m) => m.clone());
                    } else if (mesh.material) {
                        mesh.material = mesh.material.clone();
                    }
                }
            });

            object.position.set(...model.transform.position);
            object.rotation.set(...model.transform.rotation);
            object.scale.set(...model.transform.scale);

            const modelGroup = new THREE.Group();
            modelGroup.name = `model-${model.modelId}`;
            modelGroup.add(object);
            group.add(modelGroup);
        });

        // 2. 전체 모델 크기 정규화 및 중심 정렬 (다양한 CAD 스케일 대응)
        const groupBox = new THREE.Box3().setFromObject(group);
        const groupCenter = new THREE.Vector3();
        const groupSize = new THREE.Vector3();
        groupBox.getCenter(groupCenter);
        groupBox.getSize(groupSize);

        const maxDim = Math.max(groupSize.x, groupSize.y, groupSize.z);
        const targetSize = 5.5;
        const autoScale = maxDim > 0 ? targetSize / maxDim : 1;

        // 3. 각 부품의 분해 방향 계산 (전체 중심 기준 바깥 방향)
        models.forEach((model, index) => {
            const childGroup = group.children[index];
            if (!childGroup) return;

            const partBox = new THREE.Box3().setFromObject(childGroup);
            const partCenter = new THREE.Vector3();
            partBox.getCenter(partCenter);

            const explosionDir = partCenter.clone().sub(groupCenter);
            if (explosionDir.lengthSq() < 1e-6) {
                const angle = (index / Math.max(models.length, 1)) * Math.PI * 2;
                explosionDir.set(Math.cos(angle), 0.5, Math.sin(angle));
            }
            explosionDir.normalize();

            const baseDistance = maxDim > 0 ? maxDim * 0.45 : 3;

            initialTransforms.current[model.modelId] = {
                position: childGroup.position.clone(),
                direction: explosionDir,
                distance: baseDistance,
            };
        });

        group.scale.setScalar(autoScale);
        group.position.set(
            -groupCenter.x * autoScale,
            -groupCenter.y * autoScale,
            -groupCenter.z * autoScale
        );

        return () => {
            group.clear();
        };
    }, [gltfs, models]);

    // 선택된 부품 하이라이트 / Ghost Mode / 숨김 상태 반영
    useEffect(() => {
        if (!interactive || !groupRef.current) return;

        groupRef.current.children.forEach((child) => {
            const partId = child.name.replace('model-', '');
            const isHidden = hiddenPartIds.includes(partId);
            child.visible = !isHidden;

            const isSelected = selectedPartId === partId;
            const isDimmed = Boolean(selectedPartId) && !isSelected;

            child.traverse((node) => {
                if ((node as THREE.Mesh).isMesh) {
                    const mesh = node as THREE.Mesh;
                    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
                    materials.forEach((mat) => {
                        if (!mat) return;
                        mat.transparent = isDimmed;
                        mat.opacity = isDimmed ? 0.22 : 1.0;
                        mat.depthWrite = !isDimmed;

                        if ('emissive' in mat && mat.emissive instanceof THREE.Color) {
                            mat.emissive.setHex(isSelected ? 0x004466 : 0x000000);
                            if ('emissiveIntensity' in mat) {
                                (mat as THREE.MeshStandardMaterial).emissiveIntensity = isSelected ? 0.65 : 0;
                            }
                        }
                        mat.needsUpdate = true;
                    });
                }
            });
        });
    }, [interactive, selectedPartId, hiddenPartIds, models]);

    useFrame(() => {
        if (!groupRef.current) return;

        groupRef.current.children.forEach((child) => {
            const modelId = Number(child.name.replace('model-', ''));
            const initialData = initialTransforms.current[modelId];

            if (initialData) {
                const { position: initialPos, direction, distance } = initialData;
                const offset = direction.clone().multiplyScalar(distance * assemblyProgress);
                const targetPos = initialPos.clone().add(offset);
                child.position.copy(targetPos);
            }
        });
    });

    const handleClick = (e: ThreeEvent<MouseEvent>) => {
        if (!interactive) return;
        e.stopPropagation();

        let current: THREE.Object3D | null = e.object;
        while (current) {
            if (current.name.startsWith('model-')) {
                const partId = current.name.replace('model-', '');
                setSelectedPartId(partId);
                return;
            }
            current = current.parent;
        }
    };

    return <group ref={groupRef} onClick={handleClick} />;
};
