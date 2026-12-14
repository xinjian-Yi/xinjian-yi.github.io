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
  playground:['Playground','互动屏幕'], shelf:['Learning shelf','学习书架'], source:['Open source','开源'],
  research:['Research','研究笔记'], systems:['Systems','系统笔记'], about:['About me','关于我']
};
export function entries(zh) {
  const pick=(en,cn)=>zh?cn:en;
  const lessons=[['Agent loop','智能体循环'],['Attention','注意力机制'],['DPO lab','偏好优化 DPO'],['PPO','强化学习 PPO'],['Inference scheduler','推理调度']];
  return {
    playground:{
      title:pick('Hello, world.','你好，世界。'),
      text:pick('I’m Xinjian Yi. I made a little screensaver for my desk. Click the monitor or choose a pattern to see how these shapes move.','我是 Xinjian Yi，给自己的书桌做了个小屏保。点电脑屏幕，或者选一个图案，看看它会怎么动。'),
      patterns:[pick('Orbiting rings','旋转光环'),pick('Point cloud','球形点云'),pick('Waves','起伏波形')]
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
    research:{
      title:pick('How agents learn','智能体怎么学'),
      text:pick('How can an agent pick up a new skill without losing an old one? In Self-Regression-Test, we turn past successes into tests for each update.','智能体怎样在学会新技能的同时保住旧本领？在 Self-Regression-Test 这项工作里，我们把过去做对的案例变成测试，用它们检查每次更新。'),
      links:[[pick('SRT project','SRT 项目'),site+'SRT/'],[pick('Paper on arXiv','阅读论文'),'https://arxiv.org/abs/2611.36802'],[pick('Code','项目代码'),github+'xinjian-Yi/SRT'],[pick('Replay a skill update','回放技能更新'),site+'SRT/method-figure.html'],[pick('Short film','研究短片'),site+'SRT/#film']]
    },
    systems:{
      title:pick('Systems notebook','系统笔记'),
      text:pick('Where does the time go between entering a URL and seeing a page? Inspect a real browser request and compare DNS, connection setup and time to first byte.','从输入网址到看到页面，时间花在哪儿了？用浏览器的一次真实请求，看看域名解析、建立连接和等待首字节各花了多久。'),
      links:[[pick('Inspect a page load','测量一次页面加载'),site+'#request'],[pick('Read the notes','阅读笔记'),site+'#notes']]
    },
    about:{
      title:pick('Hi, I’m Xinjian Yi.','你好，我是 Xinjian Yi。'),
      text:pick('I’m curious about how agents learn, how language models change after pretraining, and what makes inference fast. I collect the code I’m learning from on the shelf.','我对智能体怎样学习、大模型后训练和推理加速感兴趣。书架上放着我用来学习的代码，从工具调用到推理调度，都能找到具体例子。'),
      links:[['GitHub  ·  @xinjian-Yi',github+'xinjian-Yi'],[pick('Public repositories','公开仓库'),github+'xinjian-Yi?tab=repositories']]
    }
  };
}
