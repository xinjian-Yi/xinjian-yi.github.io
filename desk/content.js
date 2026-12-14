// Each shelf entry opens a starting file in a fork. Keep the upstream author visible.
const github='https://github.com/';
const site='https://xinjian-yi.github.io/';
const books=[
  [
    "shareAI-lab/learn-claude-code",
    "https://github.com/xinjian-Yi/learn-claude-code/blob/main/agents/s01_agent_loop.py"
  ],
  [
    "rasbt/LLMs-from-scratch",
    "https://github.com/xinjian-Yi/LLMs-from-scratch/blob/main/ch03/01_main-chapter-code/ch03.ipynb"
  ],
  [
    "huggingface/smol-course",
    "https://github.com/xinjian-Yi/smol-course/blob/main/units/en/unit2/4.md"
  ],
  [
    "vwxyzjn/cleanrl",
    "https://github.com/xinjian-Yi/cleanrl/blob/master/cleanrl/ppo.py"
  ],
  [
    "GeeeekExplorer/nano-vllm",
    "https://github.com/xinjian-Yi/nano-vllm/blob/main/nanovllm/engine/scheduler.py"
  ]
];
export const labels={
  research:['Research','研究'], shelf:['Learning shelf','学习书架'], source:['Open source','开源'],
  paper:['Paper','论文'], systems:['Systems','系统笔记'], about:['About me','关于我']
};
export function entries(zh) {
  const pick=(en,cn)=>zh?cn:en;
  const lessons=[['Agent loop','智能体循环'],['Attention','注意力机制'],['DPO lab','偏好优化 DPO'],['PPO','强化学习 PPO'],['Inference scheduler','推理调度']];
  return {
    research:{
      title:'Self-Regression-Test',
      text:pick('Can a skill update quietly break something an agent used to do well? We turn past runs into tests, then replay them before accepting an edit.','智能体学会一项新技能时，会不会丢掉以前的能力？我们把过去的运行记录变成测试，每次更新技能前都重跑一遍。'),
      links:[[pick('Project page','项目主页'),site+'SRT/'],[pick('Replay a skill update','回放一次技能更新'),site+'SRT/method-figure.html'],[pick('Watch the short film','观看短片'),site+'SRT/#film'],[pick('Source code','项目代码'),github+'xinjian-Yi/SRT']]
    },
    shelf:{
      title:pick('Learning shelf','学习书架'),
      text:pick('Five forks for study. Pick a book or its title to open a lesson. The smaller links lead to the original repositories.','这五个 fork 用来读代码、做练习。点书脊或主题进入具体章节，小字链接到原仓库。'),
      links:books.map(([src,url],i)=>[pick(...lessons[i]),url,src,github+src])
    },
    source:{
      title:'DeerFlow',
      text:pick('One fix keeps code inside Feishu messages intact. Another lets DingTalk collect an image even when the text field is empty. Here are my patches and their review threads.','一处修复让飞书消息里的代码保持原样，另一处让钉钉在文本为空时也能接收图片。这里可以看我的补丁和评审讨论。'),
      links:[[pick('CLI and tool previews','命令行与工具预览')+'  ·  #9279',github+'bytedance/deer-flow/pull/9279'],[pick('Feishu and DingTalk','飞书和钉钉')+'  ·  #9280',github+'bytedance/deer-flow/pull/9280']]
    },
    paper:{
      title:pick('The SRT paper','SRT 论文'),
      text:pick('A search agent puts the right passage first but repeats another passage twice. Follow this example to see what a ranking score can miss.','搜索智能体把正确的段落排到了第一，却在后面重复列出同一段。这个例子说明，只看一个排名分数会漏掉什么。'),
      links:[[pick('Read on arXiv','在 arXiv 阅读'),'https://arxiv.org/abs/2611.36802'],[pick('Reranking example','查看重排序案例'),site+'SRT/reranker-example.html']]
    },
    systems:{
      title:pick('Systems notebook','系统笔记'),
      text:pick('Where does the time go between entering a URL and seeing a page? Inspect a real browser request and compare DNS, connection setup and time to first byte.','从输入网址到看到页面，时间花在哪儿了？用浏览器的一次真实请求，看看域名解析、建立连接和等待首字节各花了多久。'),
      links:[[pick('Inspect a page load','测量一次页面加载'),site+'#request'],[pick('Read the notes','阅读笔记'),site+'#notes']]
    },
    about:{
      title:pick('Hi, I’m Xinjian Yi.','你好，我是 Xinjian Yi。'),
      text:pick('I study what AI agents forget when they update their skills. This little green explorer came from the mountain scene on my GitHub profile.','我研究智能体更新技能时会遗忘什么。桌上这个系红围巾的小家伙，来自我 GitHub 封面里的山间湖畔。'),
      links:[['GitHub  ·  @xinjian-Yi',github+'xinjian-Yi'],[pick('Public repositories','公开仓库'),github+'xinjian-Yi?tab=repositories']]
    }
  };
}
