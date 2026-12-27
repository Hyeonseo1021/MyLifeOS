import { AiService } from './ai.service';

const TODO_ID = '65f000000000000000000000';

function setup(opts: { intent?: string; text?: string; toolCalls?: any[] } = {}) {
  process.env.OPENAI_API_KEY = 'test';
  process.env.TAVILY_API_KEY = 'test';
  process.env.MONGODB_URI = 'mongodb://127.0.0.1:1/test';

  const todoService = {
    findAll: jest.fn().mockResolvedValue([]),
    create: jest.fn(),
    updateStatus: jest.fn().mockResolvedValue(null),
    updateContent: jest.fn().mockResolvedValue(null),
  };
  const chatLogModel = {
    find: () => ({ sort: () => ({ limit: () => Promise.resolve([]) }) }),
    create: jest.fn(),
  };
  const sessionModel = {
    findOne: jest.fn().mockResolvedValue({ title: '기존 대화' }),
  };
  const noteModel = { aggregate: jest.fn().mockResolvedValue([]) };

  const service = new AiService(
    todoService as any,
    { getSettings: jest.fn().mockResolvedValue({ username: 'Kim' }) } as any,
    chatLogModel as any,
    sessionModel as any,
    {} as any,
    {} as any,
    noteModel as any,
  );
  const invoke = jest.fn().mockResolvedValue({
    text: opts.text ?? '',
    tool_calls: opts.toolCalls ?? [],
  });
  Object.assign(service, {
    model: { bindTools: () => ({ invoke }) },
    fastModel: {
      invoke: jest.fn().mockResolvedValue({ text: opts.intent ?? 'GENERAL' }),
    },
    embeddings: { embedQuery: jest.fn().mockResolvedValue([0.1]) },
  });
  return { service, todoService, noteModel };
}

describe('AiService.chat', () => {
  it.each([TODO_ID, 'not-an-id'])(
    '없는 할 일(%s)을 완료했다고 답하지 않는다',
    async (todoId) => {
      const { service } = setup({
        text: '완료했습니다!',
        toolCalls: [{ name: 'complete_todo', args: { todoId } }],
      });
      const { reply } = await service.chat('끝냈어', 's1');
      expect(reply).toContain('찾지 못해');
      expect(reply).not.toContain('완료했습니다!');
    },
  );

  it('없는 할 일을 수정했다고 답하지 않는다', async () => {
    const { service } = setup({
      toolCalls: [{ name: 'update_todo', args: { todoId: TODO_ID, text: 'x' } }],
    });
    const { reply } = await service.chat('바꿔줘', 's1');
    expect(reply).toContain('찾지 못해');
  });

  it('실제로 완료한 할 일은 완료했다고 답한다', async () => {
    const { service, todoService } = setup({
      toolCalls: [{ name: 'complete_todo', args: { todoId: TODO_ID } }],
    });
    todoService.updateStatus.mockResolvedValue({ text: '논문 읽기' });
    const { reply } = await service.chat('끝냈어', 's1');
    expect(reply).toBe('[논문 읽기] 일정을 완료 처리했습니다.');
  });

  it('노트 검색 오류를 사용자에게 알린다', async () => {
    const { service, noteModel } = setup({ intent: 'NOTE', text: '답변' });
    noteModel.aggregate.mockRejectedValue(new Error('no index'));
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const { reply } = await service.chat('내 노트 찾아줘', 's1');
    expect(reply).toContain('검색 중 오류');
  });

  it('검색 결과가 없을 때는 오류로 표시하지 않는다', async () => {
    const { service } = setup({ intent: 'NOTE', text: '답변' });
    const { reply } = await service.chat('내 노트 찾아줘', 's1');
    expect(reply).toBe('답변');
  });
});
