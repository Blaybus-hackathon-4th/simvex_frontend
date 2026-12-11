import type {
  ComponentDetailResult,
  Institution,
  Model3DInfo,
  ObjectDetailResult,
  ObjectSummary,
} from '@/types';

export interface MockQuizItem {
  type: string;
  question: string;
  targetPartId: string;
  hint: string;
  successMessage: string;
}

export interface MockObjectRecord {
  objectId: number;
  categoryEnum: string;
  categoryKo: string;
  folderName: string;
  summary: ObjectSummary;
  detail: ObjectDetailResult;
  components: Record<number, ComponentDetailResult>;
  quizzes: MockQuizItem[];
}

export const MOCK_INSTITUTIONS: Institution[] = [
  { institutionId: 1, institutionName: 'SIMVEX 공학 아카데미 (데모)' },
  { institutionId: 2, institutionName: '한국공학대학교' },
  { institutionId: 3, institutionName: '서울과학기술대학교' },
  { institutionId: 4, institutionName: 'KAIST 기계공학 연구실' },
  { institutionId: 5, institutionName: '포항공과대학교 (POSTECH)' },
];

function createModelThumbnail(
  title: string,
  subtitle: string,
  accent: string,
  accentSecondary: string,
  badge: string,
  glyphPaths: string
): string {
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0d1320"/>
      <stop offset="100%" stop-color="#151b28"/>
    </linearGradient>
    <radialGradient id="glow" cx="72%" cy="46%" r="48%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="strokeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${accent}"/>
      <stop offset="100%" stop-color="${accentSecondary}"/>
    </linearGradient>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.045)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="640" height="360" fill="url(#bg)"/>
  <rect width="640" height="360" fill="url(#grid)"/>
  <rect width="640" height="360" fill="url(#glow)"/>
  <g opacity="0.22" stroke="${accent}" stroke-width="1" fill="none">
    <circle cx="465" cy="175" r="108" stroke-dasharray="6 6"/>
    <circle cx="465" cy="175" r="76"/>
  </g>
  <g transform="translate(385, 95)" stroke="url(#strokeGrad)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none">
    ${glyphPaths}
  </g>
  <rect x="34" y="34" width="128" height="28" rx="14" fill="rgba(255,255,255,0.06)" stroke="${accent}" stroke-opacity="0.45"/>
  <text x="98" y="53" text-anchor="middle" fill="${accent}" font-family="Inter, sans-serif" font-size="12" font-weight="700" letter-spacing="0.8">${badge}</text>
  <text x="34" y="255" fill="#ffffff" font-family="Inter, sans-serif" font-size="30" font-weight="800" letter-spacing="0.5">${title}</text>
  <text x="34" y="287" fill="rgba(255,255,255,0.62)" font-family="Inter, sans-serif" font-size="15" font-weight="500">${subtitle}</text>
  <line x1="34" y1="316" x2="250" y2="316" stroke="url(#strokeGrad)" stroke-width="2" stroke-opacity="0.6"/>
  <text x="34" y="338" fill="rgba(255,255,255,0.38)" font-family="monospace" font-size="11">SIMVEX 3D LAB · INTERACTIVE CAD</text>
</svg>`.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function makePart(
  modelId: number,
  folderName: string,
  fileName: string,
  nameKr: string,
  nameEn: string,
  description: string,
  position: [number, number, number] = [0, 0, 0],
  rotation: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1]
): Model3DInfo {
  return {
    modelId,
    nameKr,
    nameEn,
    description,
    modelUrl: `/models/${encodeURIComponent(folderName)}/${encodeURIComponent(fileName)}`,
    transform: { position, rotation, scale },
  };
}

function makeComponentDetail(
  part: Model3DInfo,
  elements: { elementName: string; elementContent: string }[]
): ComponentDetailResult {
  return {
    componentId: part.modelId,
    componentNameKr: part.nameKr,
    componentNameEn: part.nameEn,
    componentContent: part.description,
    elements,
  };
}

// ============================================================================
// 1. V4 Engine (v4_engine)
// ============================================================================
const v4Parts: Model3DInfo[] = [
  makePart(101, 'v4_engine', 'Crankshaft.glb', '크랭크축', 'Crankshaft', '피스톤과 커넥팅 로드의 직선 왕복 운동을 회전 운동으로 변환하여 구동계로 동력을 전달하는 핵심 축 부품입니다.'),
  makePart(102, 'v4_engine', 'Piston.glb', '피스톤', 'Piston', '실린더 내부에서 연소 가스의 팽창 압력을 직접 받아 직선 왕복 운동을 수행하는 원통형 부품입니다.'),
  makePart(103, 'v4_engine', 'Piston Pin.glb', '피스톤 핀', 'Piston Pin', '피스톤과 커넥팅 로드 소단부를 연결하여 폭발 압력을 전달하고 회전 자유도를 제공하는 고강도 핀입니다.'),
  makePart(104, 'v4_engine', 'Piston Ring.glb', '피스톤 링', 'Piston Ring', '피스톤 외주 홈에 장착되어 연소실 기밀 유지, 열 전달, 실린더 벽면의 오일 막 제어를 담당합니다.'),
  makePart(105, 'v4_engine', 'Connecting Rod.glb', '커넥팅 로드', 'Connecting Rod', '피스톤과 크랭크축을 연결하여 직선 왕복 운동을 크랭크 회전 운동으로 변환·전달하는 링크 구조물입니다.'),
  makePart(106, 'v4_engine', 'Connecting Rod Cap.glb', '커넥팅 로드 캡', 'Connecting Rod Cap', '커넥팅 로드 대단부를 크랭크핀에 감싸 고정하며 베어링 하우징 역할을 수행하는 하부 캡입니다.'),
  makePart(107, 'v4_engine', 'Conrod Bolt.glb', '커넥팅 로드 볼트', 'Conrod Bolt', '커넥팅 로드와 캡을 높은 인장 하중 속에서도 견고하게 체결하는 고장력 전용 볼트입니다.'),
];

// ============================================================================
// 2. Drone (drone)
// ============================================================================
const droneParts: Model3DInfo[] = [
  makePart(201, 'drone', 'Main frame.glb', '메인 프레임', 'Main Frame', '드론의 비행 제어기, 배터리, 암(Arm) 구조를 지지하는 경량 고강성 중심 기체 프레임입니다.'),
  makePart(202, 'drone', 'Main frame_MIR.glb', '대칭 메인 프레임', 'Main Frame (Mirror)', '메인 프레임과 대칭을 이루어 기체의 무게 중심과 구조적 밸런스를 완성하는 프레임 파트입니다.'),
  makePart(203, 'drone', 'Impellar Blade.glb', '임펠러 블레이드', 'Impellar Blade', '고속 회전을 통해 공기를 하방으로 밀어내어 비행에 필요한 양력과 추력을 생성하는 프로펠러 날개입니다.'),
  makePart(204, 'drone', 'Arm gear.glb', '암 기어', 'Arm Gear', '드론 암과 구동부 사이의 회전 동력을 전달하고 각도 및 토크를 제어하는 기어 부품입니다.'),
  makePart(205, 'drone', 'Gearing.glb', '구동 기어링', 'Gearing', '모터의 고속 회전을 적절한 토크와 회전수로 감속·전달하는 기어 트레인 부품입니다.'),
  makePart(206, 'drone', 'Beater disc.glb', '로터 디스크', 'Beater Disc', '회전축과 블레이드 어셈블리 사이의 동심도를 유지하고 회전 관성을 안정화하는 디스크 부품입니다.'),
  makePart(207, 'drone', 'Leg.glb', '랜딩 레그', 'Landing Leg', '이착륙 시 기체에 가해지는 충격을 흡수하고 지면과의 안전 간격을 확보하는 지지 다리입니다.'),
  makePart(208, 'drone', 'Nut.glb', '체결 너트', 'Nut', '진동이 심한 비행 환경에서 프로펠러 및 프레임 볼트가 풀리지 않도록 고정하는 체결 부품입니다.'),
  makePart(209, 'drone', 'Screw.glb', '고정 스크류', 'Screw', '프레임과 암, 기어 하우징 등 주요 구조물을 정밀하게 결합하는 경량 체결 나사입니다.'),
  makePart(210, 'drone', 'xyz.glb', '기준 좌표 모듈', 'XYZ Axis Module', '기체의 Roll·Pitch·Yaw 3축 자세 제어 기준을 시각화하는 중심 정렬 모듈입니다.'),
];

// ============================================================================
// 4. Leaf Spring (leaf spring)
// ============================================================================
const leafSpringParts: Model3DInfo[] = [
  makePart(401, 'leaf spring', 'Leaf-Layer.glb', '판 스프링 레이어', 'Leaf Layer', '여러 겹의 탄성 강판을 적층하여 차량의 수직 하중을 지지하고 노면 충격을 탄성 변형으로 흡수합니다.'),
  makePart(402, 'leaf spring', 'Clamp-Center.glb', '센터 클램프', 'Center Clamp', '적층된 판 스프링 중앙부를 강력하게 결속하여 차축(Axle)과 정확히 정렬·고정하는 중앙 클램프입니다.'),
  makePart(403, 'leaf spring', 'Clamp-Primary.glb', '1차 클램프', 'Primary Clamp', '스프링 리프 간의 횡방향 이탈을 방지하고 하중 분산 시 겹침 상태를 유지하는 주 클램프입니다.'),
  makePart(404, 'leaf spring', 'Clamp-Secondary.glb', '2차 클램프', 'Secondary Clamp', '리바운드(복원) 행정 시 판 스프링 레이어가 벌어지는 것을 억제하는 보조 클램프입니다.'),
  makePart(405, 'leaf spring', 'Support-Chassis Rigid.glb', '리지드 섀시 서포트', 'Support Chassis Rigid', '판 스프링의 한쪽 끝을 차체 프레임에 견고하게 고정하여 구동력 및 제동력을 전달하는 브래킷입니다.'),
  makePart(406, 'leaf spring', 'Support-Chassis.glb', '섀시 서포트', 'Support Chassis', '스프링 처짐에 따른 길이 변화를 수용할 수 있도록 차체 측과 연결되는 지지 브래킷입니다.'),
  makePart(407, 'leaf spring', 'Support-Rubber 60mm.glb', '60mm 고무 부싱', 'Support Rubber 60mm', '섀시 연결부에서 발생하는 진동과 금속 간 마찰 소음을 감쇠시키는 60mm 탄성 고무 부싱입니다.'),
  makePart(408, 'leaf spring', 'Support-Rubber.glb', '고무 완충 서포트', 'Support Rubber', '과도한 하중이 작용할 때 충격을 부드럽게 완충하는 보조 탄성 고무 패드입니다.'),
  makePart(409, 'leaf spring', 'Support.glb', '하부 지지 서포트', 'Support', '판 스프링 조립체 전체를 안정적으로 받쳐주고 하중 경로를 유지하는 기본 서포트입니다.'),
];

// ============================================================================
// 5. Machine Vice (machine vice)
// ============================================================================
const machineViceParts: Model3DInfo[] = [
  makePart(501, 'machine vice', 'Part8-grundplatte.glb', '베이스 플레이트', 'Base Plate (Grundplatte)', '머신 바이스 전체 구조를 공작기계 테이블에 고정하고 가공 하중을 지지하는 하부 기반판입니다.'),
  makePart(502, 'machine vice', 'Part1.glb', '메인 바디', 'Main Body (Part1)', '고정 죠와 가동 죠의 안내 구조를 지지하는 머신 바이스의 핵심 본체 프레임입니다.'),
  makePart(503, 'machine vice', 'Part1 Fuhrung.glb', '가이드 부시', 'Guide Block (Fuhrung)', '가동 죠가 흔들림 없이 직선으로 정밀 이송되도록 안내하는 가이드 블록입니다.'),
  makePart(504, 'machine vice', 'Part2 Feste Backe.glb', '고정 죠', 'Fixed Jaw (Feste Backe)', '공작물의 기준면을 지지하며 강한 체결력에도 변형되지 않는 고정 조(Jaw) 블록입니다.'),
  makePart(505, 'machine vice', 'Part3-lose backe.glb', '가동 죠', 'Movable Jaw (Lose Backe)', '스핀들 회전에 따라 전후로 이동하며 공작물을 고정 죠 쪽으로 압착 고정하는 이동 조입니다.'),
  makePart(506, 'machine vice', 'Part4 spindelsockel.glb', '스핀들 소켓', 'Spindle Socket (Spindelsockel)', '사다리꼴 나사 스핀들을 지지하고 회전축 중심을 유지하는 베어링 블록입니다.'),
  makePart(507, 'machine vice', 'Part5-Spannbacke.glb', '클램핑 조 플레이트', 'Clamping Jaw Plate (Spannbacke)', '공작물과 직접 접촉하여 미끄럼을 방지하고 마모 시 교체가 가능한 경화 조 플레이트입니다.'),
  makePart(508, 'machine vice', 'Part6-fuhrungschiene.glb', '가이드 레일', 'Guide Rail (Fuhrungschiene)', '가동 죠의 직진도와 평행도를 정밀하게 유지해 주는 슬라이드 안내 레일입니다.'),
  makePart(509, 'machine vice', 'Part7-TrapezSpindel.glb', '사다리꼴 스핀들', 'Trapezoidal Spindle', '회전 토크를 강력한 직선 클램핑 축력으로 변환하는 사다리꼴 나사산 구동축입니다.'),
  makePart(510, 'machine vice', 'Part9-Druckhulse.glb', '압력 슬리브', 'Pressure Sleeve (Druckhulse)', '스핀들의 축방향 추력을 가동 죠에 균일하게 전달하고 마찰을 줄이는 압력 슬리브입니다.'),
];

// ============================================================================
// 6. Robot Arm (robot arm)
// ============================================================================
const robotArmParts: Model3DInfo[] = [
  makePart(601, 'robot arm', 'base.glb', '로봇 베이스', 'Robot Base', '다관절 로봇 암 전체의 자중과 작업 반력을 지면에 안정적으로 지지하는 회전 기반부입니다.'),
  makePart(602, 'robot arm', 'Part2.glb', '웨이스트 회전부 (J1)', 'Waist Turret (Joint 1)', '베이스 위에서 수평 360도 선회 운동을 담당하는 1축 회전 하우징입니다.'),
  makePart(603, 'robot arm', 'Part3.glb', '하부 암 링크 (J2)', 'Lower Arm Link (Joint 2)', '어깨 관절에 연결되어 로봇의 작업 반경과 수직 도달 높이를 결정하는 주 링크입니다.'),
  makePart(604, 'robot arm', 'Part4.glb', '엘보우 관절부 (J3)', 'Elbow Joint (Joint 3)', '하부 암과 상부 암을 연결하며 넓은 작업 영역을 확보하는 팔꿈치 회전 관절입니다.'),
  makePart(605, 'robot arm', 'Part5.glb', '상부 암 링크', 'Upper Arm Link', '엘보우에서 손목 모듈까지 동력과 케이블을 전달하는 경량 고강성 팔 구조물입니다.'),
  makePart(606, 'robot arm', 'Part6.glb', '손목 회전 모듈 (J4)', 'Wrist Roll Module (Joint 4)', '엔드 이펙터의 접근 각도를 정밀하게 회전시키는 4축 손목 구동 모듈입니다.'),
  makePart(607, 'robot arm', 'Part7.glb', '손목 피치 관절 (J5)', 'Wrist Pitch Joint (Joint 5)', '작업 대상물에 대해 공구나 그리퍼의 기울기를 정밀 제어하는 5축 관절입니다.'),
  makePart(608, 'robot arm', 'Part8.glb', '엔드 플랜지 (J6)', 'End-Effector Flange (Joint 6)', '그리퍼, 용접 토치 등 다양한 작업 툴을 장착하는 최종 출력 플랜지입니다.'),
];

// ============================================================================
// 7. Robot Gripper (robot gripper)
// ============================================================================
const robotGripperParts: Model3DInfo[] = [
  makePart(701, 'robot gripper', 'Base Plate.glb', '베이스 플레이트', 'Base Plate', '그리퍼 내부 기어와 링크 메커니즘이 정확히 조립되도록 기준면을 제공하는 하우징 플레이트입니다.'),
  makePart(702, 'robot gripper', 'Base Mounting bracket.glb', '마운팅 브래킷', 'Base Mounting Bracket', '그리퍼 모듈을 로봇 암의 엔드 플랜지에 견고하게 체결하는 어댑터 브래킷입니다.'),
  makePart(703, 'robot gripper', 'Base Gear.glb', '구동 베이스 기어', 'Base Gear', '액추에이터의 회전력을 양쪽 기어 링크에 동시에 전달하여 대칭 개폐를 유도하는 구동기어입니다.'),
  makePart(704, 'robot gripper', 'Gear link 1.glb', '기어 링크 1', 'Gear Link 1', '베이스 기어와 맞물려 좌측 핑거의 평행 이동을 구동하는 치차 일체형 링크입니다.'),
  makePart(705, 'robot gripper', 'Gear link 2.glb', '기어 링크 2', 'Gear Link 2', '기어 링크 1과 대칭으로 맞물려 우측 핑거가 동일한 각도와 힘으로 닫히도록 동기화합니다.'),
  makePart(706, 'robot gripper', 'Link.glb', '평행 보조 링크', 'Parallel Link', '4절 링크 기구를 구성하여 핑거가 벌어지거나 닫힐 때도 항상 평행을 유지하게 합니다.'),
  makePart(707, 'robot gripper', 'Gripper.glb', '그리퍼 핑거', 'Gripper Finger', '대상 물체와 직접 접촉하여 안정적인 파지력(Gripping Force)을 제공하는 집게 핑거입니다.'),
  makePart(708, 'robot gripper', 'Pin.glb', '힌지 핀', 'Hinge Pin', '링크와 핑거, 베이스 플레이트 사이의 회전 관절 축을 구성하는 정밀 원통 핀입니다.'),
];

// ============================================================================
// 8. Suspension (suspension)
// ============================================================================
const suspensionParts: Model3DInfo[] = [
  makePart(801, 'suspension', 'BASE.glb', '하부 마운트 베이스', 'Lower Mount Base', '서스펜션 조립체를 휠 허브 또는 로워 암에 고정하고 수직 충격을 전달받는 하부 베이스입니다.'),
  makePart(802, 'suspension', 'SPRING.glb', '코일 스프링', 'Coil Spring', '차체 하중을 지지하고 노면 요철에 의한 충격 에너지를 탄성 에너지로 저장·완충하는 나선형 스프링입니다.'),
  makePart(803, 'suspension', 'ROD.glb', '댐퍼 피스톤 로드', 'Damper Piston Rod', '유압 실린더 내부에서 왕복 운동하며 스프링의 잔여 진동을 감쇠시키는 고경도 크롬 도금 축입니다.'),
  makePart(804, 'suspension', 'NUT.glb', '프리로드 조절 너트', 'Preload Nut', '코일 스프링의 초기 압축량(프리로드)과 차고를 정밀하게 조절·고정하는 나사산 너트입니다.'),
  makePart(805, 'suspension', 'NIT.glb', '상부 리테이너 너트', 'Top Retainer Nut', '피스톤 로드 상단과 마운트 어셈블리를 안전하게 체결하여 스프링 장력을 고정하는 상부 너트입니다.'),
];

function buildComponentsMap(
  parts: Model3DInfo[],
  extraElements?: Record<number, { elementName: string; elementContent: string }[]>
): Record<number, ComponentDetailResult> {
  const map: Record<number, ComponentDetailResult> = {};
  for (const part of parts) {
    map[part.modelId] = makeComponentDetail(
      part,
      extraElements?.[part.modelId] ?? [
        { elementName: '주요 역할', elementContent: part.description },
        { elementName: '학습 포인트', elementContent: '조립/분해 슬라이더를 움직여 인접 부품과의 체결 방향 및 간섭 여부를 확인해 보세요.' },
      ]
    );
  }
  return map;
}

export const MOCK_OBJECTS: MockObjectRecord[] = [
  {
    objectId: 1,
    categoryEnum: 'AUTOMOTIVE_ENGINEERING',
    categoryKo: '자동차공학',
    folderName: 'v4_engine',
    summary: {
      objectId: 1,
      objectImageUrl: createModelThumbnail(
        'V4 Engine',
        '4기통 V형 내연기관 왕복 동력 변환 구조',
        '#00E0FF',
        '#3B82F6',
        'AUTOMOTIVE',
        '<rect x="28" y="34" width="38" height="54" rx="6"/><rect x="94" y="34" width="38" height="54" rx="6"/><line x1="47" y1="88" x2="72" y2="128"/><line x1="113" y1="88" x2="88" y2="128"/><circle cx="80" cy="134" r="20"/><circle cx="80" cy="134" r="7"/>'
      ),
      objectNameKr: 'V4 엔진',
      objectNameEn: 'V4 Engine',
      objectContent: '피스톤의 직선 왕복 운동을 커넥팅 로드와 크랭크축을 통해 회전 동력으로 변환하는 V형 4기통 엔진 핵심 어셈블리입니다.',
      objectTags: ['자동차공학', '내연기관'],
    },
    detail: {
      objectId: 1,
      objectNameKr: 'V4 엔진',
      objectNameEn: 'V4 Engine',
      discription: {
        objectContent:
          'V4 엔진은 4개의 실린더를 V자 형태로 2개씩 배치한 내연기관입니다. 피스톤, 커넥팅 로드, 크랭크축이 연동되어 연소 폭발 에너지를 연속적인 회전 동력으로 변환합니다.',
        principle: [
          '흡입·압축·폭발·배기의 4행정 사이클을 통해 열에너지를 기계적 일로 변환합니다.',
          '피스톤의 직선 왕복 운동이 커넥팅 로드를 거쳐 크랭크축의 회전 운동으로 전환됩니다.',
          '피스톤 링이 연소실 기밀과 오일 제어를 동시에 수행합니다.',
        ],
        structuralAdvantages: [
          '직렬 4기통(I4) 대비 엔진 전체 길이가 짧아 콤팩트한 패키징이 가능합니다.',
          '크랭크축 길이가 짧아 비틀림 강성이 우수합니다.',
        ],
        designConstraints: [
          '양쪽 뱅크에 실린더 헤드가 각각 필요해 부품 수와 제조 비용이 증가합니다.',
          '뱅크 각도에 따른 1·2차 진동 상쇄를 위해 밸런스 샤프트 설계가 중요합니다.',
        ],
      },
      models: v4Parts,
    },
    components: buildComponentsMap(v4Parts, {
      101: [
        { elementName: '재료 특성', elementContent: '고탄소 단조강 또는 구상흑연주철을 사용하여 반복 비틀림 피로 하중을 견딥니다.' },
        { elementName: '운동 변환', elementContent: '편심된 크랭크핀이 커넥팅 로드의 힘을 회전 토크로 바꿉니다.' },
      ],
      102: [
        { elementName: '열부하 대응', elementContent: '열전도율이 높고 가벼운 알루미늄 합금으로 제작되어 왕복 관성력을 줄입니다.' },
        { elementName: '체결 구조', elementContent: '피스톤 핀과 링 홈을 통해 기밀과 하중 전달을 동시에 달성합니다.' },
      ],
    }),
    quizzes: [
      {
        type: 'BLIND_QUIZ',
        question: '피스톤의 직선 왕복 운동을 회전 운동으로 최종 변환하여 구동계로 동력을 전달하는 부품은 무엇인가요?',
        targetPartId: '101',
        hint: '엔진 하부 중앙에 위치하며 여러 개의 편심 핀을 가진 긴 회전축입니다.',
        successMessage: '정답입니다! 크랭크축(Crankshaft)은 커넥팅 로드로부터 전달받은 직선 힘을 회전 토크로 변환하는 엔진의 척추입니다.',
      },
      {
        type: 'BLIND_QUIZ',
        question: '연소 가스의 폭발 압력을 직접 받아 실린더 내부에서 상하로 왕복 운동하는 원통형 부품은 무엇인가요?',
        targetPartId: '102',
        hint: '외주에 링 홈이 있으며 커넥팅 로드 상단과 핀으로 연결됩니다.',
        successMessage: '정답입니다! 피스톤(Piston)은 연소 에너지를 기계적 운동으로 처음 받아내는 핵심 부품입니다.',
      },
      {
        type: 'BLIND_QUIZ',
        question: '피스톤과 크랭크축 사이를 연결하여 왕복 운동과 회전 운동을 매개하는 링크 부품은 무엇인가요?',
        targetPartId: '105',
        hint: '소단부는 피스톤 핀에, 대단부는 크랭크핀에 체결되는 막대형 부품입니다.',
        successMessage: '정답입니다! 커넥팅 로드(Connecting Rod)는 폭발 행정의 압축 하중과 고속 왕복의 인장 하중을 모두 견뎌야 합니다.',
      },
    ],
  },
  {
    objectId: 2,
    categoryEnum: 'AEROSPACE_ENGINEERING',
    categoryKo: '항공우주',
    folderName: 'drone',
    summary: {
      objectId: 2,
      objectImageUrl: createModelThumbnail(
        'Quad Drone',
        '다축 로터 추진 및 경량 프레임 비행체 구조',
        '#33FF57',
        '#00E0FF',
        'AEROSPACE',
        '<line x1="35" y1="35" x2="125" y2="125"/><line x1="125" y1="35" x2="35" y2="125"/><circle cx="35" cy="35" r="22"/><circle cx="125" cy="35" r="22"/><circle cx="35" cy="125" r="22"/><circle cx="125" cy="125" r="22"/><rect x="64" y="64" width="32" height="32" rx="6"/>'
      ),
      objectNameKr: '쿼드콥터 드론',
      objectNameEn: 'Quadcopter Drone',
      objectContent: '대칭형 메인 프레임과 기어 구동 로터, 랜딩 레그로 구성된 수직이착륙(VTOL) 무인 비행체 3D 어셈블리입니다.',
      objectTags: ['항공우주', '비행체'],
    },
    detail: {
      objectId: 2,
      objectNameKr: '쿼드콥터 드론',
      objectNameEn: 'Quadcopter Drone',
      discription: {
        objectContent:
          '쿼드콥터 드론은 경량 대칭 프레임과 고속 회전 임펠러 블레이드의 양력 차이를 제어해 호버링과 3축 기동을 수행하는 멀티로터 비행체입니다.',
        principle: [
          '서로 반대 방향으로 회전하는 로터 쌍이 반토크(Anti-torque)를 상쇄하여 안정적인 비행 자세를 유지합니다.',
          '각 로터의 RPM 차이를 제어해 Roll, Pitch, Yaw 및 고도를 정밀하게 조절합니다.',
        ],
        structuralAdvantages: [
          '수직 이착륙(VTOL)과 정지 비행(호버링)이 가능해 협소한 공간에서도 운용할 수 있습니다.',
          '모듈형 프레임과 표준 체결 구조로 파손 부품 교체가 용이합니다.',
        ],
        designConstraints: [
          '배터리 에너지 밀도 한계로 인해 기체 경량화와 강성 확보 사이의 트레이드오프가 중요합니다.',
          '로터 진동이 비행 제어 센서(IMU)에 전달되지 않도록 공진 억제 설계가 필요합니다.',
        ],
      },
      models: droneParts,
    },
    components: buildComponentsMap(droneParts),
    quizzes: [
      {
        type: 'BLIND_QUIZ',
        question: '고속 회전을 통해 공기를 아래로 밀어내어 비행에 필요한 양력과 추력을 생성하는 부품은 무엇인가요?',
        targetPartId: '203',
        hint: '공기역학적 날개 형상을 가진 프로펠러(블레이드) 파트입니다.',
        successMessage: '정답입니다! 임펠러 블레이드(Impellar Blade)는 회전 속도와 받음각을 통해 비행 양력을 만들어냅니다.',
      },
      {
        type: 'BLIND_QUIZ',
        question: '이착륙 시 지면 충격을 흡수하고 기체 하부를 보호하는 지지 구조물은 무엇인가요?',
        targetPartId: '207',
        hint: '드론 하부에 장착되는 다리 형태의 부품입니다.',
        successMessage: '정답입니다! 랜딩 레그(Landing Leg)는 착륙 하중을 분산하고 하부 센서와 배터리를 보호합니다.',
      },
    ],
  },
  {
    objectId: 4,
    categoryEnum: 'AUTOMOTIVE_ENGINEERING',
    categoryKo: '자동차공학',
    folderName: 'leaf spring',
    summary: {
      objectId: 4,
      objectImageUrl: createModelThumbnail(
        'Leaf Spring',
        '적층 탄성 강판 기반 상용차 현가 장치',
        '#38BDF8',
        '#818CF8',
        'AUTOMOTIVE',
        '<path d="M 16 70 Q 80 125 144 70"/><path d="M 28 84 Q 80 128 132 84"/><path d="M 44 98 Q 80 128 116 98"/><rect x="70" y="72" width="20" height="42" rx="4"/><circle cx="16" cy="70" r="8"/><circle cx="144" cy="70" r="8"/>'
      ),
      objectNameKr: '판 스프링',
      objectNameEn: 'Leaf Spring',
      objectContent: '다층 탄성 강판(Leaf)과 클램프, 섀시 고무 서포트로 구성되어 고하중 차량의 충격 흡수 및 차축 지지를 담당하는 현가 장치입니다.',
      objectTags: ['자동차공학', '현가장치'],
    },
    detail: {
      objectId: 4,
      objectNameKr: '판 스프링',
      objectNameEn: 'Leaf Spring',
      discription: {
        objectContent:
          '판 스프링(Leaf Spring)은 곡률을 가진 여러 장의 스프링 강판을 겹쳐 중앙 클램프로 결속한 현가 장치입니다. 굽힘 탄성을 이용해 노면 충격을 흡수하고 판 간 마찰로 자체 감쇠 효과를 냅니다.',
        principle: [
          '수직 하중이 가해지면 아치형 판 스프링이 펴지면서 굽힘 탄성 에너지를 저장합니다.',
          '겹쳐진 강판 사이의 층간 마찰력이 진동을 자연스럽게 감쇠시킵니다.',
        ],
        structuralAdvantages: [
          '구조가 단순하고 내구성이 매우 높아 화물차·상용차의 고하중 지지에 최적화되어 있습니다.',
          '별도의 링크 없이도 차축의 위치 결정과 구동/제동 토크 지지를 겸할 수 있습니다.',
        ],
        designConstraints: [
          '스프링 자체 중량이 무거워 현가하 질량이 증가하고 승차감이 단단해질 수 있습니다.',
          '판 간 마찰로 인한 마모와 소음 방지를 위해 부싱 및 윤활 관리가 필요합니다.',
        ],
      },
      models: leafSpringParts,
    },
    components: buildComponentsMap(leafSpringParts),
    quizzes: [
      {
        type: 'BLIND_QUIZ',
        question: '적층된 판 스프링 중앙부를 강력하게 결속하고 차축과의 정렬 기준을 유지하는 부품은 무엇인가요?',
        targetPartId: '402',
        hint: '스프링 레이어 정중앙을 감싸는 클램프입니다.',
        successMessage: '정답입니다! 센터 클램프(Center Clamp)는 다층 강판의 중심 정렬과 결속력을 유지합니다.',
      },
      {
        type: 'BLIND_QUIZ',
        question: '차량 하중을 직접 지지하며 굽힘 탄성 변형으로 노면 충격을 흡수하는 핵심 적층 강판은 무엇인가요?',
        targetPartId: '401',
        hint: '완만한 곡선을 그리며 길게 뻗어 있는 주 스프링 본체입니다.',
        successMessage: '정답입니다! 판 스프링 레이어(Leaf Layer)는 굽힘 응력을 분산시켜 높은 하중을 안정적으로 지탱합니다.',
      },
    ],
  },
  {
    objectId: 5,
    categoryEnum: 'MECHANICAL_ENGINEERING',
    categoryKo: '기계공학',
    folderName: 'machine vice',
    summary: {
      objectId: 5,
      objectImageUrl: createModelThumbnail(
        'Machine Vice',
        '사다리꼴 스핀들 기반 정밀 공작물 클램핑 지그',
        '#F59E0B',
        '#EF4444',
        'MECHANICAL',
        '<rect x="18" y="102" width="124" height="24" rx="4"/><rect x="24" y="54" width="28" height="48" rx="3"/><rect x="82" y="54" width="28" height="48" rx="3"/><line x1="110" y1="78" x2="148" y2="78"/><circle cx="148" cy="78" r="10"/>'
      ),
      objectNameKr: '머신 바이스',
      objectNameEn: 'Machine Vice',
      objectContent: '사다리꼴 나사 스핀들과 고정·가동 죠, 정밀 가이드 레일로 공작물을 강력하고 정밀하게 고정하는 공작기계용 바이스입니다.',
      objectTags: ['기계공학', '치공구'],
    },
    detail: {
      objectId: 5,
      objectNameKr: '머신 바이스',
      objectNameEn: 'Machine Vice',
      discription: {
        objectContent:
          '머신 바이스(Machine Vice)는 밀링 머신이나 드릴링 머신 작업 시 공작물을 정밀한 직각도와 강한 체결력으로 고정하는 기계 가공용 치공구(Fixture)입니다.',
        principle: [
          '사다리꼴 나사(Trapezoidal Thread) 스핀들의 회전 토크를 높은 직선 축력(클램핑력)으로 변환합니다.',
          '가이드 레일과 슬라이드 블록이 가동 죠의 부상(들뜸)을 방지하며 평행 이동을 보장합니다.',
        ],
        structuralAdvantages: [
          '높은 자기잠금(Self-locking) 특성으로 절삭 진동 속에서도 체결력이 유지됩니다.',
          '마모되는 클램핑 조 플레이트만 별도로 교체할 수 있어 유지보수가 경제적입니다.',
        ],
        designConstraints: [
          '체결 시 가동 죠가 미세하게 떠오르는 현상을 막기 위해 가이드 공차 관리가 정밀해야 합니다.',
          '스핀들 나사면의 마찰 손실이 크므로 주기적인 윤활이 필요합니다.',
        ],
      },
      models: machineViceParts,
    },
    components: buildComponentsMap(machineViceParts),
    quizzes: [
      {
        type: 'BLIND_QUIZ',
        question: '회전 토크를 강력한 직선 클램핑 축력으로 변환해 가동 죠를 밀어주는 나사축 부품은 무엇인가요?',
        targetPartId: '509',
        hint: '사다리꼴(Trapezoidal) 나사산을 가진 중심 회전축입니다.',
        successMessage: '정답입니다! 사다리꼴 스핀들(Trapezoidal Spindle)은 큰 축방향 하중을 견디며 자기잠금 기능으로 공작물을 단단히 고정합니다.',
      },
      {
        type: 'BLIND_QUIZ',
        question: '스핀들 회전에 따라 가이드 레일 위를 이동하며 공작물을 압착하는 이동형 조(Jaw)는 무엇인가요?',
        targetPartId: '505',
        hint: '고정 죠와 마주 보며 전후로 움직이는 블록입니다.',
        successMessage: '정답입니다! 가동 죠(Movable Jaw)는 가이드 레일을 따라 평행 이동하며 다양한 크기의 공작물을 고정합니다.',
      },
    ],
  },
  {
    objectId: 6,
    categoryEnum: 'ROBOTICS_ENGINEERING',
    categoryKo: '로봇공학',
    folderName: 'robot arm',
    summary: {
      objectId: 6,
      objectImageUrl: createModelThumbnail(
        'Robot Arm',
        '6자유도 다관절 산업용 매니퓰레이터 구조',
        '#A855F7',
        '#00E0FF',
        'ROBOTICS',
        '<rect x="44" y="122" width="72" height="18" rx="4"/><line x1="80" y1="122" x2="54" y2="76"/><line x1="54" y1="76" x2="108" y2="42"/><line x1="108" y1="42" x2="132" y2="62"/><circle cx="80" cy="116" r="10"/><circle cx="54" cy="76" r="10"/><circle cx="108" cy="42" r="9"/>'
      ),
      objectNameKr: '다관절 로봇 암',
      objectNameEn: '6-DOF Robot Arm',
      objectContent: '베이스부터 6축 엔드 플랜지까지 직렬 링크와 회전 관절로 구성되어 3차원 공간에서 자유로운 위치·자세 제어가 가능한 산업용 로봇 암입니다.',
      objectTags: ['로봇공학', '매니퓰레이터'],
    },
    detail: {
      objectId: 6,
      objectNameKr: '다관절 로봇 암',
      objectNameEn: '6-DOF Robot Arm',
      discription: {
        objectContent:
          '다관절 로봇 암은 6개의 회전 관절(J1~J6)을 직렬로 연결하여 3차원 작업 공간 내 임의의 위치(X, Y, Z)와 자세(Roll, Pitch, Yaw)에 도달할 수 있는 매니퓰레이터입니다.',
        principle: [
          '정기구학(Forward Kinematics)으로 각 관절 각도에서 말단 위치를 계산하고, 역기구학(Inverse Kinematics)으로 목표 경로를 추종합니다.',
          '하부 3축(J1~J3)은 말단의 공간 위치를, 상부 손목 3축(J4~J6)은 말단의 자세를 담당합니다.',
        ],
        structuralAdvantages: [
          '설치 면적 대비 작업 반경(Workspace)이 매우 넓고 장애물 회피 유연성이 뛰어납니다.',
          '엔드 플랜지 교체만으로 용접, 도장, 조립, 픽앤플레이스 등 다목적 작업이 가능합니다.',
        ],
        designConstraints: [
          '직렬 링크 특성상 관절 오차가 말단으로 누적되므로 고정밀 감속기와 엔코더가 필수적입니다.',
          '특이점(Singularity) 부근에서는 관절 속도가 급증하므로 경로 계획 시 회피가 필요합니다.',
        ],
      },
      models: robotArmParts,
    },
    components: buildComponentsMap(robotArmParts),
    quizzes: [
      {
        type: 'BLIND_QUIZ',
        question: '로봇 암 전체의 자중과 동적 반력을 지면에 지지하며 1축 회전의 기준이 되는 하부 구조물은 무엇인가요?',
        targetPartId: '601',
        hint: '로봇의 가장 아래쪽에 고정되는 원형 기반 파트입니다.',
        successMessage: '정답입니다! 로봇 베이스(Robot Base)는 전체 매니퓰레이터의 강성과 정밀도의 기준이 됩니다.',
      },
      {
        type: 'BLIND_QUIZ',
        question: '그리퍼나 용접 토치 등 다양한 작업 툴을 최종적으로 장착하는 6축 출력부는 무엇인가요?',
        targetPartId: '608',
        hint: '손목 끝단에 위치한 최종 플랜지 부품입니다.',
        successMessage: '정답입니다! 엔드 플랜지(End-Effector Flange)는 로봇이 실제 작업 도구를 결합하는 인터페이스입니다.',
      },
    ],
  },
  {
    objectId: 7,
    categoryEnum: 'ROBOTICS_ENGINEERING',
    categoryKo: '로봇공학',
    folderName: 'robot gripper',
    summary: {
      objectId: 7,
      objectImageUrl: createModelThumbnail(
        'Robot Gripper',
        '기어 동기화 평행 4절 링크 파지 엔드이펙터',
        '#06B6D4',
        '#10B981',
        'ROBOTICS',
        '<rect x="52" y="106" width="56" height="24" rx="4"/><circle cx="66" cy="90" r="12"/><circle cx="94" cy="90" r="12"/><path d="M 56 84 L 36 52 L 50 28"/><path d="M 104 84 L 124 52 L 110 28"/>'
      ),
      objectNameKr: '로봇 그리퍼',
      objectNameEn: 'Robot Gripper',
      objectContent: '구동 기어와 대칭 4절 평행 링크 메커니즘을 통해 양쪽 핑거가 항상 평행을 유지하며 물체를 정밀하게 파지하는 로봇 엔드 이펙터입니다.',
      objectTags: ['로봇공학', '엔드이펙터'],
    },
    detail: {
      objectId: 7,
      objectNameKr: '로봇 그리퍼',
      objectNameEn: 'Robot Gripper',
      discription: {
        objectContent:
          '로봇 그리퍼는 단일 액추에이터의 회전 동력을 기어 트레인과 평행 링크(4-Bar Linkage)를 통해 양측 핑거에 대칭 분배하여 물체를 안정적으로 집는 말단 장치입니다.',
        principle: [
          '베이스 기어가 회전하면 맞물린 두 기어 링크가 반대 방향으로 동일 각도만큼 회전합니다.',
          '보조 평행 링크가 평행사변형 기구를 형성해 개폐 폭과 무관하게 핑거 접촉면의 평행을 유지합니다.',
        ],
        structuralAdvantages: [
          '단일 구동원으로 좌우 대칭 동기화 파지가 가능해 제어가 단순하고 경량입니다.',
          '평행 파지 구조 덕분에 다양한 크기의 직육면체·원통형 부품을 안정적으로 잡을 수 있습니다.',
        ],
        designConstraints: [
          '기어 백래시와 힌지 핀 간극이 누적되면 정밀 파지 오차가 발생할 수 있습니다.',
          '과도한 파지력은 대상물 손상을 유발하므로 토크/전류 제한 제어가 필요합니다.',
        ],
      },
      models: robotGripperParts,
    },
    components: buildComponentsMap(robotGripperParts),
    quizzes: [
      {
        type: 'BLIND_QUIZ',
        question: '액추에이터의 회전력을 양쪽 기어 링크에 전달하여 좌우 대칭 개폐를 시작하는 핵심 구동기어는 무엇인가요?',
        targetPartId: '703',
        hint: '베이스 플레이트 위에서 기어 링크와 맞물리는 원형 기어입니다.',
        successMessage: '정답입니다! 구동 베이스 기어(Base Gear)는 단일 모터의 힘을 양쪽 핑거 메커니즘으로 전달합니다.',
      },
      {
        type: 'BLIND_QUIZ',
        question: '그리퍼가 열리고 닫힐 때도 대상 물체와 닿는 핑거가 항상 평행을 유지하도록 돕는 부품은 무엇인가요?',
        targetPartId: '706',
        hint: '기어 링크와 함께 4절 평행사변형 링크를 구성하는 보조 막대입니다.',
        successMessage: '정답입니다! 평행 보조 링크(Parallel Link) 덕분에 물체 크기가 달라져도 핑거가 평행하게 접촉합니다.',
      },
    ],
  },
  {
    objectId: 8,
    categoryEnum: 'AUTOMOTIVE_ENGINEERING',
    categoryKo: '자동차공학',
    folderName: 'suspension',
    summary: {
      objectId: 8,
      objectImageUrl: createModelThumbnail(
        'Suspension',
        '코일오버 스프링·유압 댐퍼 충격 완충 어셈블리',
        '#EC4899',
        '#3B82F6',
        'AUTOMOTIVE',
        '<line x1="80" y1="22" x2="80" y2="138"/><path d="M 52 44 L 108 56 L 52 68 L 108 80 L 52 92 L 108 104 L 52 116"/><rect x="56" y="20" width="48" height="12" rx="4"/><rect x="56" y="126" width="48" height="14" rx="4"/>'
      ),
      objectNameKr: '코일오버 서스펜션',
      objectNameEn: 'Coilover Suspension',
      objectContent: '코일 스프링의 탄성 완충과 피스톤 로드 댐퍼의 진동 감쇠를 동축으로 결합한 고성능 차량용 서스펜션 모듈입니다.',
      objectTags: ['자동차공학', '서스펜션'],
    },
    detail: {
      objectId: 8,
      objectNameKr: '코일오버 서스펜션',
      objectNameEn: 'Coilover Suspension',
      discription: {
        objectContent:
          '코일오버 서스펜션은 쇼크 업소버(댐퍼) 외부를 코일 스프링이 동축으로 감싸는 구조로, 노면 충격 흡수와 차체 진동 억제, 차고 조절 기능을 하나로 통합한 현가 모듈입니다.',
        principle: [
          '코일 스프링이 비틀림 탄성 변형으로 충격 에너지를 흡수합니다.',
          '피스톤 로드가 댐퍼 내부 오일을 오리피스로 통과시키며 운동 에너지를 열에너지로 소산해 진동을 감쇠시킵니다.',
          '프리로드 너트 위치 조절을 통해 스프링 초기 장력과 차고를 세팅합니다.',
        ],
        structuralAdvantages: [
          '스프링과 댐퍼가 일체형으로 배치되어 공간 효율이 높고 정비성이 우수합니다.',
          '주행 목적에 따라 스프링 레이트와 프리로드를 세밀하게 튜닝할 수 있습니다.',
        ],
        designConstraints: [
          '지속적인 반복 하중과 열 발생으로 댐퍼 오일 점도가 저하되는 페이드 현상을 관리해야 합니다.',
          '스프링 강성과 감쇠비(Damping Ratio)가 맞지 않으면 승차감이나 접지력이 저하됩니다.',
        ],
      },
      models: suspensionParts,
    },
    components: buildComponentsMap(suspensionParts),
    quizzes: [
      {
        type: 'BLIND_QUIZ',
        question: '노면 요철에 의한 충격 에너지를 나선형 탄성 변형으로 저장하고 차체 하중을 지지하는 부품은 무엇인가요?',
        targetPartId: '802',
        hint: '댐퍼 외부를 감싸고 있는 나선형(코일) 부품입니다.',
        successMessage: '정답입니다! 코일 스프링(Coil Spring)은 비틀림 탄성을 활용해 차체 하중을 지지하고 충격을 1차 완충합니다.',
      },
      {
        type: 'BLIND_QUIZ',
        question: '코일 스프링의 초기 압축량(프리로드)과 차고를 정밀하게 조절하는 나사산 부품은 무엇인가요?',
        targetPartId: '804',
        hint: '스프링 시트 아래에서 회전시켜 높이를 맞추는 너트입니다.',
        successMessage: '정답입니다! 프리로드 조절 너트(Preload Nut)로 서스펜션의 초기 장력과 차고를 튜닝할 수 있습니다.',
      },
    ],
  },
];

export const MOCK_OBJECT_MAP: Record<number, MockObjectRecord> = Object.fromEntries(
  MOCK_OBJECTS.map((obj) => [obj.objectId, obj])
);

export const MOCK_COMPONENT_MAP: Record<number, ComponentDetailResult> = Object.assign(
  {},
  ...MOCK_OBJECTS.map((obj) => obj.components)
);
