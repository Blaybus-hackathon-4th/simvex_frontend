import {
  MOCK_COMPONENT_MAP,
  MOCK_INSTITUTIONS,
  MOCK_OBJECT_MAP,
  MOCK_OBJECTS,
  type MockObjectRecord,
} from '@/data/mockData';
import type { ApiResponse, NoteItem } from '@/types';
import { useViewerStore } from '@/store/viewerStore';

interface LocalChatMessage {
  chatContent: string;
  senderType: 'USER' | 'AI';
}

interface LocalChatSession {
  chatSessionId: number;
  chatSessionTitle: string;
  chatMessages: LocalChatMessage[];
}

interface StoredNote extends NoteItem {
  objectId: number;
}

const NOTES_STORAGE_KEY = 'simvex:localNotes';
const CHAT_STORAGE_PREFIX = 'simvex:localChatSessions:';
const quizRotationIndex: Record<string, number> = {};

function ok<T>(result: T, message = '성공입니다.'): ApiResponse<T> {
  return {
    isSuccess: true,
    code: 'COMMON200',
    message,
    result,
  };
}

function fail<T = null>(message: string, code = 'COMMON400'): ApiResponse<T | null> {
  return {
    isSuccess: false,
    code,
    message,
    result: null,
  };
}

function parseUrl(endpoint: string, params?: Record<string, any> | null) {
  const normalized = endpoint.replace(/^\/api\/v1/, '');
  const [rawPath, rawQuery = ''] = normalized.split('?');
  const searchParams = new URLSearchParams(rawQuery);
  if (params && typeof params === 'object') {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) searchParams.set(k, String(v));
    });
  }
  return {
    path: rawPath.startsWith('/') ? rawPath : `/${rawPath}`,
    searchParams,
  };
}

// ============================================================================
// LocalStorage Helpers: Notes
// ============================================================================
function loadAllNotes(): StoredNote[] {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAllNotes(notes: StoredNote[]) {
  localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
}

// ============================================================================
// LocalStorage Helpers: Chat Sessions
// ============================================================================
function loadChatSessions(objectId: number): LocalChatSession[] {
  try {
    const raw = localStorage.getItem(`${CHAT_STORAGE_PREFIX}${objectId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveChatSessions(objectId: number, sessions: LocalChatSession[]) {
  localStorage.setItem(`${CHAT_STORAGE_PREFIX}${objectId}`, JSON.stringify(sessions));
}

// ============================================================================
// Context-Aware Local AI Docent Engine (with 3D Viewer Control)
// ============================================================================
function generateDocentReply(record: MockObjectRecord | undefined, userMessage: string): string {
  const text = userMessage.trim();
  const lower = text.toLowerCase();

  if (!record) {
    return '현재 선택된 3D 모델 정보를 찾을 수 없습니다. 대시보드에서 모델을 다시 선택해 주세요.';
  }

  const { detail } = record;
  const parts = detail.models;
  const viewerStore = useViewerStore.getState();

  // 1) 뷰어 분해/조립/초기화 제어 명령 감지
  if (/(분해|펼쳐|열어|explode|내부)/.test(lower)) {
    const targetVal = /(조금|살짝|반만|50)/.test(lower) ? 50 : 85;
    viewerStore.setSliderValue(targetVal);
    return `⚙️ **${detail.objectNameKr}** 모델을 ${targetVal}% 수준으로 분해했습니다.\n\n내부에 배치된 총 ${parts.length}개의 주요 부품(${parts
      .slice(0, 4)
      .map((p) => p.nameKr)
      .join(', ')}${parts.length > 4 ? ' 등' : ''})의 조립 방향과 구조를 자유롭게 회전하며 살펴보세요!`;
  }

  if (/(조립|합쳐|닫아|초기화|원래|리셋|reset|assemble)/.test(lower)) {
    viewerStore.setSliderValue(0);
    viewerStore.setSelectedPartId(null);
    return `⚙️ **${detail.objectNameKr}** 모델을 원래의 조립 상태(0%)로 복원하고 선택을 해제했습니다.`;
  }

  // 2) 특정 부품 이름 매칭 -> 해당 부품 자동 선택 + 상세 설명
  const matchedPart = parts.find((p) => {
    const kr = p.nameKr.toLowerCase().replace(/\s+/g, '');
    const en = p.nameEn.toLowerCase();
    const compact = lower.replace(/\s+/g, '');
    return compact.includes(kr) || lower.includes(en) || (en.split(' ')[0].length >= 3 && lower.includes(en.split(' ')[0]));
  });

  if (matchedPart) {
    viewerStore.setSelectedPartId(String(matchedPart.modelId));
    const comp = record.components[matchedPart.modelId];
    const extraInfo =
      comp?.elements && comp.elements.length > 0
        ? `\n\n📌 **세부 포인트**\n${comp.elements.map((e) => `• **${e.elementName}**: ${e.elementContent}`).join('\n')}`
        : '';

    return `🎯 **${matchedPart.nameKr} (${matchedPart.nameEn})** 부품을 선택해 하이라이트했습니다.\n\n${matchedPart.description}${extraInfo}`;
  }

  // 3) 원리 / 작동 방식 질문
  if (/(원리|작동|동작|어떻게|어디에|역할|구조)/.test(lower)) {
    const principles = detail.discription.principle.map((p, i) => `${i + 1}. ${p}`).join('\n');
    return `📘 **${detail.objectNameKr} (${detail.objectNameEn}) 작동 원리**\n\n${detail.discription.objectContent}\n\n${principles}\n\n💡 *"분해해줘"* 또는 특정 부품 이름을 말씀하시면 3D 뷰어를 직접 제어해 드릴 수 있어요.`;
  }

  // 4) 장단점 / 제약 / 설계 질문
  if (/(장점|단점|특징|제약|설계|주의|비교)/.test(lower)) {
    const adv = detail.discription.structuralAdvantages.map((a) => `• ${a}`).join('\n');
    const con = detail.discription.designConstraints.map((c) => `• ${c}`).join('\n');
    return `🔍 **${detail.objectNameKr} 구조적 장점 및 설계 고려사항**\n\n✅ **구조적 장점**\n${adv}\n\n⚠️ **설계 제약 및 고려사항**\n${con}`;
  }

  // 5) 부품 목록 질문
  if (/(부품|목록|구성|몇 개|뭐가 있)/.test(lower)) {
    const list = parts.map((p, idx) => `${idx + 1}. **${p.nameKr}** (${p.nameEn})`).join('\n');
    return `🧩 **${detail.objectNameKr}**는 총 **${parts.length}개**의 부품으로 구성되어 있습니다.\n\n${list}\n\n궁금한 부품 이름을 입력하시면 해당 부품을 바로 포커싱하고 설명해 드립니다.`;
  }

  // 6) 기본 응답 (현재 선택된 부품 컨텍스트 반영)
  const selectedId = viewerStore.selectedPartId ? Number(viewerStore.selectedPartId) : null;
  const selectedPart = selectedId ? parts.find((p) => p.modelId === selectedId) : null;

  if (selectedPart) {
    return `현재 선택된 **${selectedPart.nameKr} (${selectedPart.nameEn})** 기준으로 답변드릴게요.\n\n${selectedPart.description}\n\n전체 **${detail.objectNameKr}**의 작동 원리나 다른 부품(${parts
      .filter((p) => p.modelId !== selectedPart.modelId)
      .slice(0, 3)
      .map((p) => p.nameKr)
      .join(', ')})에 대해서도 물어보시거나, *"분해해줘"* / *"조립해줘"*로 뷰어를 제어해 보세요!`;
  }

  return `**${detail.objectNameKr} (${detail.objectNameEn})**에 대한 질문 감사합니다!\n\n${detail.discription.objectContent}\n\n아래와 같이 질문해 보시면 더 구체적으로 도와드릴 수 있어요:\n• *"작동 원리가 뭐야?"*\n• *"장점과 설계 제약 알려줘"*\n• *"${parts[0]?.nameKr}의 역할이 뭐야?"*\n• *"내부가 보고 싶어, 분해해줘"*`;
}

// ============================================================================
// Local PDF Report Generator
// ============================================================================
function buildLocalReport(record: MockObjectRecord, intent: string) {
  const { detail } = record;
  const notes = loadAllNotes().filter((n) => n.objectId === record.objectId);
  const sessions = loadChatSessions(record.objectId);
  const totalUserQuestions = sessions.reduce(
    (acc, s) => acc + s.chatMessages.filter((m) => m.senderType === 'USER').length,
    0
  );

  const intentLabelMap: Record<string, string> = {
    과제: '공학 이론 및 원리 탐구 리포트',
    요약: '핵심 구조 요약 리포트',
    비즈니스: '산업 활용 및 가치 분석 리포트',
    발표: '프레젠테이션 발표용 스크립트 리포트',
  };

  const subtitle = intentLabelMap[intent] ?? `맞춤형 분석 리포트 (${intent})`;

  const overviewParts = [
    `본 문서는 '${detail.objectNameKr} (${detail.objectNameEn})' 3D 공학 모델을 대상으로 '${intent}' 목적에 맞춰 작성된 학습 분석 리포트입니다.`,
    detail.discription.objectContent,
  ];

  if (intent === '발표') {
    overviewParts.push(
      `[발표 오프닝 제안] "안녕하세요. 오늘은 ${detail.objectNameKr}의 핵심 구조와 ${detail.models.length}개 주요 부품이 어떻게 상호작용하여 공학적 목표를 달성하는지 3D 분해 모델과 함께 살펴보겠습니다."`
    );
  } else if (intent === '비즈니스') {
    overviewParts.push(
      `[비즈니스 관점] 본 어셈블리는 ${record.categoryKo} 분야에서 높은 신뢰성과 유지보수 효율을 제공하며, 모듈형 부품 설계를 통해 제조 원가 절감 및 품질 표준화에 기여합니다.`
    );
  }

  const principlesText = detail.discription.principle.map((p, i) => `${i + 1}. ${p}`).join('\n');
  const advantagesText = detail.discription.structuralAdvantages.map((a) => `- ${a}`).join('\n');
  const constraintsText = detail.discription.designConstraints.map((c) => `- ${c}`).join('\n');
  const partsSummary = detail.models
    .slice(0, 6)
    .map((m) => `- ${m.nameKr} (${m.nameEn}): ${m.description}`)
    .join('\n');

  const analysisSections = [
    `[핵심 작동 원리]\n${principlesText}`,
    `[주요 구성 부품 (${detail.models.length}종 중 핵심 부품)]\n${partsSummary}`,
    `[구조적 장점]\n${advantagesText}`,
    `[설계 제약 및 고려사항]\n${constraintsText}`,
  ];

  if (notes.length > 0) {
    analysisSections.push(
      `[사용자 학습 노트 반영 (${notes.length}건)]\n${notes.map((n, i) => `${i + 1}. ${n.noteContent}`).join('\n')}`
    );
  }

  const conclusionParts = [
    `${detail.objectNameKr}는 각 부품의 정밀한 기구학적·역학적 조화를 통해 설계 목표를 달성하는 대표적인 ${record.categoryKo} 시스템입니다.`,
    `3D 분해/조립 시뮬레이션과 부품별 상세 탐색${totalUserQuestions > 0 ? ` 및 AI 도슨트 질의(${totalUserQuestions}회)` : ''}을 통해 실제 도면만으로는 파악하기 어려운 공간적 간섭과 하중 전달 경로를 직관적으로 이해할 수 있었습니다.`,
  ];

  if (intent === '발표') {
    conclusionParts.push(
      `[발표 클로징 제안] "이상으로 ${detail.objectNameKr}의 구조와 작동 원리 분석을 마치겠습니다. 감사합니다."`
    );
  }

  const keywords = [
    detail.objectNameKr,
    detail.objectNameEn,
    record.categoryKo,
    ...record.summary.objectTags,
    ...detail.models.slice(0, 2).map((m) => m.nameKr),
  ].filter((v, idx, arr) => Boolean(v) && arr.indexOf(v) === idx);

  return {
    title: `${detail.objectNameKr} (${detail.objectNameEn}) - ${subtitle}`,
    overview: overviewParts.join('\n\n'),
    analysis: analysisSections.join('\n\n'),
    conclusion: conclusionParts.join('\n\n'),
    keywords: keywords.slice(0, 6),
  };
}

// ============================================================================
// Main Mock API Router
// ============================================================================
export async function handleMockApi<T = any>(
  endpoint: string,
  method: string,
  data?: any,
  params?: any
): Promise<T | null> {
  const upperMethod = method.toUpperCase();
  const { path, searchParams } = parseUrl(endpoint, params);

  // 1) 기관 목록 조회: GET /members/institutions
  if (upperMethod === 'GET' && path === '/members/institutions') {
    return ok(MOCK_INSTITUTIONS) as unknown as T;
  }

  // 2) 기관 인증 로그인: POST /members/login
  if (upperMethod === 'POST' && path === '/members/login') {
    const institutionId = Number(data?.institutionId);
    const verificationCode = String(data?.verificationCode ?? '');
    if (!institutionId || !/^\d{6}$/.test(verificationCode)) {
      return fail('기관을 선택하고 6자리 숫자 인증 코드를 입력해 주세요.') as unknown as T;
    }
    return ok('local-demo-session', '인증이 완료되었습니다.') as unknown as T;
  }

  // 3) 오브젝트 목록 조회: GET /objects?category=...
  if (upperMethod === 'GET' && path === '/objects') {
    const category = searchParams.get('category');
    const filtered = category
      ? MOCK_OBJECTS.filter((obj) => obj.categoryEnum === category)
      : MOCK_OBJECTS;
    return ok(filtered.map((obj) => obj.summary)) as unknown as T;
  }

  // 4) 오브젝트 검색: GET /objects/search?keyword=...
  if (upperMethod === 'GET' && path === '/objects/search') {
    const keyword = (searchParams.get('keyword') ?? '').trim().toLowerCase();
    const matched = !keyword
      ? MOCK_OBJECTS
      : MOCK_OBJECTS.filter((obj) => {
          const haystack = [
            obj.summary.objectNameKr,
            obj.summary.objectNameEn,
            obj.summary.objectContent ?? '',
            obj.categoryKo,
            ...(obj.summary.objectTags ?? []),
            ...obj.detail.models.map((m) => `${m.nameKr} ${m.nameEn}`),
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(keyword);
        });
    return ok(matched.map((obj) => obj.summary)) as unknown as T;
  }

  // 5) ID 목록으로 오브젝트 조회: GET /objects/by-ids?ids=1,2
  if (upperMethod === 'GET' && path === '/objects/by-ids') {
    const idsParam = searchParams.get('ids') ?? '';
    const ids = idsParam
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n));
    const list = ids
      .map((id) => MOCK_OBJECT_MAP[id]?.summary)
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
    return ok(list) as unknown as T;
  }

  // 6) 오브젝트 상세 조회: GET /objects/:id/details
  const detailMatch = path.match(/^\/objects\/(\d+)\/details$/);
  if (upperMethod === 'GET' && detailMatch) {
    const objectId = Number(detailMatch[1]);
    const record = MOCK_OBJECT_MAP[objectId];
    if (!record) return fail('해당 3D 오브젝트를 찾을 수 없습니다.', 'OBJECT404') as unknown as T;
    return ok(record.detail) as unknown as T;
  }

  // 7) 부품 상세 조회: GET /objects/components/:componentId
  const compMatch = path.match(/^\/objects\/components\/(\d+)$/);
  if (upperMethod === 'GET' && compMatch) {
    const componentId = Number(compMatch[1]);
    const comp = MOCK_COMPONENT_MAP[componentId];
    if (!comp) return fail('해당 부품을 찾을 수 없습니다.', 'COMPONENT404') as unknown as T;
    return ok(comp) as unknown as T;
  }

  // 8) 노트 조회: GET /notes?objectId=:id
  if (upperMethod === 'GET' && path === '/notes') {
    const objectId = Number(searchParams.get('objectId'));
    const notes = loadAllNotes()
      .filter((n) => n.objectId === objectId)
      .map(({ noteId, noteContent }) => ({ noteId, noteContent }));
    return ok(notes) as unknown as T;
  }

  // 9) 노트 생성: POST /notes
  if (upperMethod === 'POST' && path === '/notes') {
    const objectId = Number(data?.objectId);
    const noteContent = String(data?.noteContent ?? '').trim();
    if (!noteContent) return fail('노트 내용을 입력해 주세요.') as unknown as T;

    const allNotes = loadAllNotes();
    const newNote: StoredNote = {
      noteId: Date.now(),
      objectId,
      noteContent,
    };
    saveAllNotes([...allNotes, newNote]);
    return ok({ noteId: newNote.noteId, noteContent: newNote.noteContent }) as unknown as T;
  }

  // 10) 노트 수정: PUT/PATCH /notes/:noteId
  const noteMatch = path.match(/^\/notes\/(\d+)$/);
  if ((upperMethod === 'PUT' || upperMethod === 'PATCH') && noteMatch) {
    const noteId = Number(noteMatch[1]);
    const noteContent = String(data?.noteContent ?? '').trim();
    const allNotes = loadAllNotes();
    const updated = allNotes.map((n) => (n.noteId === noteId ? { ...n, noteContent } : n));
    saveAllNotes(updated);
    return ok({ noteId, noteContent }) as unknown as T;
  }

  // 11) 노트 삭제: DELETE /notes/:noteId
  if (upperMethod === 'DELETE' && noteMatch) {
    const noteId = Number(noteMatch[1]);
    const allNotes = loadAllNotes();
    saveAllNotes(allNotes.filter((n) => n.noteId !== noteId));
    return ok({ deletedNoteId: noteId }) as unknown as T;
  }

  // 12) 채팅 이력 조회: GET /chat/:objectId
  const chatMatch = path.match(/^\/chat\/(\d+)$/);
  if (upperMethod === 'GET' && chatMatch) {
    const objectId = Number(chatMatch[1]);
    const sessions = loadChatSessions(objectId);
    return ok(sessions) as unknown as T;
  }

  // 13) 채팅 메시지 전송: POST /chat/:objectId
  if (upperMethod === 'POST' && chatMatch) {
    const objectId = Number(chatMatch[1]);
    const userMessage = String(data?.userMessage ?? '').trim();
    const requestedSessionId = data?.chatSessionId ?? null;

    const sessions = loadChatSessions(objectId);
    const record = MOCK_OBJECT_MAP[objectId];
    const aiReply = generateDocentReply(record, userMessage);

    let targetSession =
      requestedSessionId !== null
        ? sessions.find((s) => s.chatSessionId === Number(requestedSessionId))
        : undefined;

    if (!targetSession) {
      const nextId =
        sessions.length > 0 ? Math.max(...sessions.map((s) => s.chatSessionId)) + 1 : 1;
      const title =
        userMessage.length > 22 ? `${userMessage.slice(0, 22)}...` : userMessage || `대화 #${nextId}`;
      targetSession = {
        chatSessionId: nextId,
        chatSessionTitle: title,
        chatMessages: [],
      };
      sessions.push(targetSession);
    }

    targetSession.chatMessages.push(
      { chatContent: userMessage, senderType: 'USER' },
      { chatContent: aiReply, senderType: 'AI' }
    );

    saveChatSessions(objectId, sessions);
    return ok(targetSession) as unknown as T;
  }

  // 14) 퀴즈 생성: POST /quizzes
  if (upperMethod === 'POST' && path === '/quizzes') {
    const objectId = Number(data?.currentModel);
    const record = MOCK_OBJECT_MAP[objectId];
    if (!record || record.quizzes.length === 0) {
      return fail('해당 모델의 퀴즈 데이터가 없습니다.') as unknown as T;
    }

    const interacted: string[] = Array.isArray(data?.interactedParts) ? data.interactedParts : [];
    const key = String(objectId);
    const currentIdx = quizRotationIndex[key] ?? 0;
    quizRotationIndex[key] = (currentIdx + 1) % record.quizzes.length;

    // 상호작용한 부품 중 퀴즈가 있으면 우선 활용하되 순환 제공
    const interactedQuiz =
      currentIdx === 0
        ? record.quizzes.find((q) => interacted.includes(q.targetPartId))
        : undefined;

    const chosen = interactedQuiz ?? record.quizzes[currentIdx];
    return ok(chosen) as unknown as T;
  }

  // 15) PDF 리포트 생성: GET /pdf/:objectId?intent=...
  const pdfMatch = path.match(/^\/pdf\/(\d+)$/);
  if (upperMethod === 'GET' && pdfMatch) {
    const objectId = Number(pdfMatch[1]);
    const intent = searchParams.get('intent') || '과제';
    const record = MOCK_OBJECT_MAP[objectId];
    if (!record) return fail('해당 모델의 리포트를 생성할 수 없습니다.') as unknown as T;

    const report = buildLocalReport(record, intent);
    return ok(report) as unknown as T;
  }

  console.warn(`[Mock API] Unhandled request: ${upperMethod} ${path}`);
  return null;
}
