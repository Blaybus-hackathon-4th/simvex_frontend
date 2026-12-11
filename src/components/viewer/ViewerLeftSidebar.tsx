import { Suspense, useState, useMemo, memo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Lightformer, useGLTF } from '@react-three/drei';
import { ChevronDown, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { ModelViewer } from '@/components/three/ModelViewer';
import { useViewerStore } from '@/store/viewerStore';
import type { ObjectDetailResult } from '@/types';

interface ViewerSidebarProps {
  objectId: string; // object id 받아서 폴더 매핑
  objectData: ObjectDetailResult;
  sliderValue: number;
  setSliderValue: (value: number) => void;
  selectedPartId: string | null;
  setSelectedPartId: (id: string | null) => void;
}

/** ViewerPage와 동일한 폴더 매핑 */
const FOLDER_MAP: Record<string, string> = {
  '1': 'v4_engine',
  '2': 'drone',
  '4': 'leaf spring',
  '5': 'machine vice',
  '6': 'robot arm',
  '7': 'robot gripper',
  '8': 'suspension',
};

function getFolderName(objectId: string) {
  return FOLDER_MAP[objectId] || 'v4_engine';
}

function getCleanFileName(modelUrl: string) {
  const fileName = modelUrl.split('/').pop() || '';
  // '+'를 공백으로 처리 + 퍼센트 디코딩
  return decodeURIComponent(fileName.replace(/\+/g, ' '));
}

/**
 * 공백 폴더/파일명까지 안전하게 URL 인코딩
 * - public/models/leaf spring/Arm gear.glb 같은 케이스 대응
 */
function buildThumbUrl(folderName: string, cleanFileName: string) {
  return `/models/${encodeURIComponent(folderName)}/${encodeURIComponent(cleanFileName)}`;
}

/** GLB 썸네일 컴포넌트 (작은 3D 미리보기) */
const PartThumb = memo(({ url }: { url: string }) => {
  const { scene } = useGLTF(url);
  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  return (
    <Canvas className='w-10 h-10' camera={{ position: [1.8, 1.6, 1.8], fov: 40 }} gl={{ antialias: true, alpha: true }}>
      <Suspense fallback={null}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 3, 3]} intensity={1.2} />
        <primitive object={clonedScene} />
        <OrbitControls enableZoom={false} enablePan={false} enableRotate={false} />
      </Suspense>
    </Canvas>
  );
});
PartThumb.displayName = 'PartThumb';

const ViewerLeftSidebar = ({
  objectId,
  objectData,
  sliderValue,
  setSliderValue,
  selectedPartId,
  setSelectedPartId,
}: ViewerSidebarProps) => {
  const [isListOpen, setIsListOpen] = useState(true);
  const toggleList = () => setIsListOpen((v) => !v);
  const hiddenPartIds = useViewerStore((state) => state.hiddenPartIds);
  const togglePartVisibility = useViewerStore((state) => state.togglePartVisibility);

  const folderName = getFolderName(objectId);

  return (
    <aside className='absolute left-6 top-20 w-80 z-40 flex flex-col gap-4 max-h-[calc(100vh-100px)] pointer-events-auto'>
      {/* 1-1 Mini Map */}
      <div className='bg-[#1e1e1e]/90 backdrop-blur-md border border-white/10 rounded-xl p-1 relative group overflow-hidden shrink-0'>
        <div className='relative w-full h-32 bg-surface rounded-lg border border-blue-500/30 flex items-center justify-center overflow-hidden'>
          <Canvas camera={{ position: [10, 10, 10], fov: 50 }}>
            <Suspense fallback={null}>
              <Environment resolution={128}>
                <Lightformer intensity={2} position={[0, 8, 2]} scale={[10, 6, 1]} rotation={[Math.PI / 2, 0, 0]} />
                <Lightformer intensity={1.2} position={[6, 4, 6]} scale={[6, 6, 1]} color='#dbeafe' target={[0, 0, 0]} />
              </Environment>
              <ambientLight intensity={0.6} />
              <directionalLight position={[5, 10, 5]} intensity={1.5} />
              <ModelViewer models={objectData.models} assemblyProgress={0} />
              <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
            </Suspense>
          </Canvas>

          <div className='absolute bottom-2 left-3 text-[10px] text-gray-400 font-mono pointer-events-none'>
            X: 12.4 / Y: -8.1 / Z: 35.0
          </div>
        </div>
      </div>

      {/* 1-2 Controls & List */}
      <div
        className={`flex-1 bg-[#1e1e1e]/90 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden flex flex-col shadow-2xl transition-all duration-300 ease-in-out ${
          isListOpen ? 'max-h-150' : 'max-h-40'
        }`}
      >
        {/* Slider */}
        <div className='px-5 py-4 border-b border-white/5 shrink-0'>
          <div className='flex justify-between items-center mb-3'>
            <span className='text-sm font-bold text-gray-200'>조립 상태</span>
          </div>
          <input
            type='range'
            min='0'
            max='100'
            value={sliderValue}
            onChange={(e) => setSliderValue(Number(e.target.value))}
            className='w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-500'
          />
          <div className='flex justify-between text-[10px] text-gray-500 mt-2 font-medium'>
            <span>조립</span>
            <span>분해</span>
          </div>
        </div>

        {/* Parts Header */}
        <div
          className='px-5 py-3 flex justify-between items-center cursor-pointer hover:bg-white/5 transition-colors border-b border-white/5 shrink-0'
          onClick={toggleList}
        >
          <div className='flex items-center gap-2'>
            <span className='text-sm font-bold text-gray-200'>부품</span>
            <span className='bg-blue-600/90 text-[10px] text-white px-2 py-0.5 rounded-full font-bold shadow-sm'>
              {objectData.models.length}
            </span>
          </div>

          {isListOpen ? (
            <ChevronDown size={16} className='text-gray-400 transition-colors' />
          ) : (
            <ChevronRight size={16} className='text-gray-400 transition-colors' />
          )}
        </div>

        {/* Parts List */}
        <div
          className={`flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1 transition-all duration-300 ${
            isListOpen ? 'opacity-100' : 'opacity-0 pointer-events-none h-0'
          }`}
        >
          {objectData.models.map((model) => {
            const isSelected = selectedPartId === model.modelId.toString();

            // ViewerPage와 동일한 방식으로 파일명 추출 후 폴더 매핑 적용
            const cleanFileName = getCleanFileName(model.modelUrl);
            const thumbGlbUrl = buildThumbUrl(folderName, cleanFileName);

            return (
              <div
                key={model.modelId}
                onClick={() => setSelectedPartId(model.modelId.toString())}
                className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-all group relative
                ${isSelected ? 'bg-white/10 border border-white/5' : 'hover:bg-white/5 border border-transparent'}`}
              >
                {/* 썸네일 */}
                <div className='w-10 h-10 rounded-md bg-[#252525] flex items-center justify-center shrink-0 border border-white/5 overflow-hidden'>
                  <Suspense fallback={null}>
                    <PartThumb url={thumbGlbUrl} />
                  </Suspense>
                </div>

                {/* Text */}
                <div className='flex-1 min-w-0 flex flex-col justify-center'>
                  <div className={`text-sm font-medium truncate ${isSelected ? 'text-white' : 'text-gray-300'}`}>
                    {model.nameEn}
                  </div>
                  <div className='text-[10px] text-gray-500 truncate mt-0.5 font-medium'>{model.nameKr}</div>
                </div>

                {/* Eye */}
                <button
                  className={`p-1.5 rounded-md transition-colors shrink-0 cursor-pointer
                    ${hiddenPartIds.includes(model.modelId.toString())
                      ? 'text-red-400 hover:text-red-300 hover:bg-white/10'
                      : isSelected
                        ? 'text-gray-300 hover:text-white hover:bg-white/10'
                        : 'text-gray-600 hover:text-gray-300'}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePartVisibility(model.modelId.toString());
                  }}
                  title={hiddenPartIds.includes(model.modelId.toString()) ? '부품 표시' : '부품 숨기기'}
                >
                  {hiddenPartIds.includes(model.modelId.toString()) ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>

                {isSelected && (
                  <div className='absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-blue-500 rounded-r-full' />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
};

export default ViewerLeftSidebar;
