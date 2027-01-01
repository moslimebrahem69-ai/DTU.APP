/* ── Robot Learning · ETH Zürich ──────────────────────────────────────────
   بيانات الكورس كما هي على صفحته الرسمية: ١١ محاضرة، سلايدات كل محاضرة،
   الأوراق اللي بتتناقش، والجلسات الضيفة، وواجبات الكود الأربعة.
   المحتوى إنجليزي زي ما هو، والشرح حواليه عربي. التواريخ مش معروضة:
   الكورس بيتقرا بالترتيب مش بالتقويم. */

export type Paper = { title: string; url: string };
export type Guest = { name: string; role: string; videoId: string | null };
export type Lecture = {
  n: number;
  title: string;
  titleAr: string;
  videoId: string | null;
  slides: string | null;
  papers: Paper[];
  guest: Guest | null;
};
export type Homework = { n: number; week: number; title: string; url: string };
export type GuestSession = { week: number; name: string; role: string };

export const ROBOT_LEARNING = {
  id: 'robot-learning',
  title: 'Robot Learning',
  subtitle: 'من الأساسيات لنماذج التأسيس',
  lecturer: 'Oier Mees',
  blurb:
    'كورس ETH Zürich كامل عن تعلّم الروبوتات: من التحكم والتعلّم بالمحاكاة والتعلّم بالتعزيز، لحد نماذج الرؤية واللغة والحركة ونماذج التأسيس للروبوتات.',
  /* الأهداف والتقييم وشكل الجلسة: من صفحة الكورس نفسها، بالعربي. */
  objectives: [
    'تفهم أساسيات التعلّم بالمحاكاة، والتعلّم بالتعزيز، وتعلّم السياسات.',
    'تطبّق أنظمة تعلّم روبوت بسيطة في المحاكاة وعلى روبوت حقيقي.',
    'تتعرف على نماذج الرؤية واللغة والحركة ونماذج التأسيس للروبوتات.',
    'تصمّم وتقيّم خطوط تعلّم قابلة للتوسّع تربط الإدراك بالتحكم بالاستدلال متعدد الوسائط.',
  ] as string[],
  assessment: [
    { label: 'عرض ورقة وإدارة المناقشة (مجموعة)', percent: 20 },
    { label: 'واجبات الكود العملية', percent: 40 },
    { label: 'المشروع النهائي (مجموعة)', percent: 40 },
  ] as { label: string; percent: number }[],
  format: [
    'الجلسة بتبدأ بمحاضرة في الموضوع الأساسي.',
    'بعدها مناقشة ورقة علمية يقودها الطلاب.',
    'وفي أسابيع مختارة، محاضرة ضيف قصيرة تقفل الجلسة.',
  ] as string[],
  tutorialNote:
    'قبل التمرين، مساعد التدريس بيلخّص المحتوى ويشرح التمارين، وبعدها بيفضل في القاعة يساعد الطلاب.',
  /* أسبوع ١٢ جلسة ضيف لوحدها، من غير تسجيل ولا أوراق. */
  guestSession: { week: 12, name: 'Dieter Fox', role: 'Prof. University of Washington & Director AI2' } as GuestSession,
  lectures: [
  {
    "n": 1,
    "title": "Introduction to Robot Learning",
    "titleAr": "مقدمة في تعلّم الروبوتات",
    "videoId": "X0k14u6pSxw",
    "slides": "https://cvg.ethz.ch/lectures/Robot-Learning/lectures/lecture1_intro.pdf",
    "papers": [],
    "guest": null
  },
  {
    "n": 2,
    "title": "Robot Control & MDPs",
    "titleAr": "التحكم في الروبوت وعمليات ماركوف",
    "videoId": "5-Bb84eTTqQ",
    "slides": "https://cvg.ethz.ch/lectures/Robot-Learning/lectures/lecture2_control_mdp.pdf",
    "papers": [
      {
        "title": "Simple random search provides a competitive approach to RL",
        "url": "https://arxiv.org/abs/1803.07055"
      },
      {
        "title": "Deep RL Doesn’t Work Yet",
        "url": "https://www.alexirpan.com/2018/02/14/rl-hard.html"
      },
      {
        "title": "Curiosity-driven Exploration by Self-supervised Prediction",
        "url": "https://arxiv.org/pdf/1705.05363"
      }
    ],
    "guest": {
      "name": "Abishek Gupta",
      "role": "Prof. University of Washington",
      "videoId": "aG8NPTPhwkE"
    }
  },
  {
    "n": 3,
    "title": "Imitation Learning",
    "titleAr": "التعلّم بالمحاكاة",
    "videoId": "Ef4R5s1LqoQ",
    "slides": "https://cvg.ethz.ch/lectures/Robot-Learning/lectures/lecture3_imitation.pdf",
    "papers": [
      {
        "title": "Causal Confusion in IL",
        "url": "https://arxiv.org/abs/1905.11979"
      },
      {
        "title": "The surprising effectiveness of representation learning for visual imitation",
        "url": "https://arxiv.org/abs/2112.01511"
      },
      {
        "title": "Transporter Networks: Rearranging the Visual World for Robotic Manipulation",
        "url": "https://arxiv.org/pdf/2010.14406"
      }
    ],
    "guest": {
      "name": "Danfei Xu",
      "role": "Prof. Georgia Tech",
      "videoId": "qvTP6T5oq1w"
    }
  },
  {
    "n": 4,
    "title": "Reinforcement Learning I",
    "titleAr": "التعلّم بالتعزيز ١",
    "videoId": "90raNpc11tQ",
    "slides": "https://cvg.ethz.ch/lectures/Robot-Learning/lectures/lecture4_rl_I.pdf",
    "papers": [
      {
        "title": "Evolution Strategies as a Scalable Alternative to RL",
        "url": "https://arxiv.org/abs/1703.03864"
      },
      {
        "title": "Learning Synergies between Pushing and Grasping",
        "url": "https://arxiv.org/abs/1803.09956"
      },
      {
        "title": "Precise and Dexterous Robotic Manipulation via Human-in-the-Loop Reinforcement Learning",
        "url": "https://arxiv.org/pdf/2410.21845"
      }
    ],
    "guest": {
      "name": "Aviral Kumar",
      "role": "Prof. Carnegie Mellon University & Google DeepMind",
      "videoId": "fHHLmTu9sFk"
    }
  },
  {
    "n": 5,
    "title": "Reinforcement Learning II",
    "titleAr": "التعلّم بالتعزيز ٢",
    "videoId": "AdTGz8YnnlE",
    "slides": "https://cvg.ethz.ch/lectures/Robot-Learning/lectures/lecture5_rl_II.pdf",
    "papers": [
      {
        "title": "End-to-End Training of Deep Visuomotor Policies",
        "url": "https://arxiv.org/abs/1504.00702"
      },
      {
        "title": "Eureka: Human-Level Reward Design via Coding LLMs",
        "url": "https://arxiv.org/abs/2310.12931"
      },
      {
        "title": "Latent Plans for Task Agnostic Offline Reinforcement Learning",
        "url": "https://arxiv.org/pdf/2209.08959"
      }
    ],
    "guest": {
      "name": "Andrew Wagenmaker",
      "role": "Postdoc UC Berkeley",
      "videoId": "CPmTpXA5azw"
    }
  },
  {
    "n": 6,
    "title": "Generative Models",
    "titleAr": "النماذج التوليدية",
    "videoId": "qd6Ldsuu46I",
    "slides": "https://cvg.ethz.ch/lectures/Robot-Learning/lectures/lecture6_generative.pdf",
    "papers": [
      {
        "title": "Planning with Diffusion for Flexible Behavior Synthesis",
        "url": "https://arxiv.org/abs/2205.09991"
      },
      {
        "title": "Implicit Behavioral Cloning",
        "url": "https://arxiv.org/pdf/2109.00137"
      },
      {
        "title": "Steering Your Diffusion Policy with Latent Space RL",
        "url": "https://arxiv.org/abs/2506.15799"
      }
    ],
    "guest": {
      "name": "Cheng Chi",
      "role": "Co-Founder Sunday Robotics, Lead of Diffusion Policy & UMI",
      "videoId": "tvFvIEOBKfM"
    }
  },
  {
    "n": 7,
    "title": "Sequence Modeling and Transformers",
    "titleAr": "نمذجة التسلسل والمحوّلات",
    "videoId": "imSTfMJjp7M",
    "slides": "https://cvg.ethz.ch/lectures/Robot-Learning/lectures/lecture7_sequence_modeling.pdf",
    "papers": [
      {
        "title": "Decision Transformer: RL via Sequence Modeling",
        "url": "https://arxiv.org/abs/2106.01345"
      },
      {
        "title": "Learning Fine-Grained Bimanual Manipulation (ALOHA)",
        "url": "https://arxiv.org/abs/2304.13705"
      },
      {
        "title": "Humanoid Locomotion as Next Token Prediction",
        "url": "https://arxiv.org/pdf/2402.19469"
      }
    ],
    "guest": {
      "name": "Ted Xiao",
      "role": "Co-Founder Prometheus, ex-Google",
      "videoId": "VS7Ulaugevg"
    }
  },
  {
    "n": 8,
    "title": "World Models",
    "titleAr": "نماذج العالم",
    "videoId": "cTTmUZlOF2s",
    "slides": "https://cvg.ethz.ch/lectures/Robot-Learning/lectures/lecture8_world_models.pdf",
    "papers": [
      {
        "title": "Learning Universal Policies via Text-Guided Video Generation",
        "url": "https://arxiv.org/abs/2302.00111"
      },
      {
        "title": "Training Agents Inside of Scalable World Models",
        "url": "https://arxiv.org/abs/2509.24527"
      },
      {
        "title": "World Action Models are Zero-shot Policies",
        "url": "https://dreamzero0.github.io/DreamZero.pdf"
      }
    ],
    "guest": {
      "name": "Scott Reed",
      "role": "Principal Research Scientist NVIDIA GEAR Lab",
      "videoId": "fqkp_wkov6M"
    }
  },
  {
    "n": 9,
    "title": "Generalist Robot Policies",
    "titleAr": "سياسات الروبوت العامة",
    "videoId": "dtofzDY9zuo",
    "slides": "https://cvg.ethz.ch/lectures/Robot-Learning/lectures/lecture9_generalist_policies.pdf",
    "papers": [
      {
        "title": "Language Conditioned Imitation Learning over Unstructured Data",
        "url": "https://arxiv.org/pdf/2005.07648"
      },
      {
        "title": "A Generalist Agent (Gato)",
        "url": "https://arxiv.org/abs/2205.06175"
      },
      {
        "title": "π∗0.6: a VLA That Learns From Experience",
        "url": "https://arxiv.org/abs/2511.14759"
      }
    ],
    "guest": {
      "name": "Quan Vuong",
      "role": "Co-Founder Physical Intelligence",
      "videoId": "pzolgvyWEFY"
    }
  },
  {
    "n": 10,
    "title": "Embodied Reasoning and Test-time Scaling",
    "titleAr": "الاستدلال المجسّم والتوسّع وقت التشغيل",
    "videoId": "CxhrjQuGEuE",
    "slides": "https://cvg.ethz.ch/lectures/Robot-Learning/lectures/lecture10_reasoning.pdf",
    "papers": [
      {
        "title": "In-Context Imitation Learning via Next-Token Prediction",
        "url": "https://arxiv.org/pdf/2408.15980"
      },
      {
        "title": "VOYAGER: An Open-Ended Embodied Agent with LLMs",
        "url": "https://arxiv.org/abs/2305.16291"
      },
      {
        "title": "Training Strategies for Efficient Embodied Reasoning",
        "url": "https://arxiv.org/pdf/2505.08243"
      }
    ],
    "guest": {
      "name": "Archit Sharma",
      "role": "Research Scientist Google DeepMind, Co-creator Gemini Deep Think series",
      "videoId": "oBEkY6NeE_o"
    }
  },
  {
    "n": 11,
    "title": "Frontier & Open Problem",
    "titleAr": "الحدود والمسائل المفتوحة",
    "videoId": "eL4lcy1KNzE",
    "slides": "https://cvg.ethz.ch/lectures/Robot-Learning/lectures/lecture11_frontiers.pdf",
    "papers": [
      {
        "title": "A Path Towards Autonomous Machine Intelligence",
        "url": "https://openreview.net/pdf?id=BZ5a1r-kVsf"
      },
      {
        "title": "The Bitter Lesson",
        "url": "http://www.incompleteideas.net/IncIdeas/BitterLesson.html"
      },
      {
        "title": "Intelligence without Representation",
        "url": "https://people.csail.mit.edu/brooks/papers/representation.pdf"
      }
    ],
    "guest": {
      "name": "Lucas Beyer",
      "role": "Meta Superintelligence Labs",
      "videoId": "0XB7fNS_ONg"
    }
  }
] as Lecture[],
  homework: [
  {
    "n": 1,
    "week": 1,
    "title": "PyTorch & NumPy",
    "url": "https://github.com/mees-robot-learning-course/ethz-course-2026/tree/main/hw1_pytorch_tutorial"
  },
  {
    "n": 2,
    "week": 2,
    "title": "Robot Control & MDPs",
    "url": "https://github.com/mees-robot-learning-course/ethz-course-2026/tree/main/hw2_robot_control_mdps"
  },
  {
    "n": 3,
    "week": 3,
    "title": "Imitation Learning",
    "url": "https://github.com/mees-robot-learning-course/ethz-course-2026/tree/main/hw3_imitation_learning"
  },
  {
    "n": 4,
    "week": 5,
    "title": "Reinforcement Learning",
    "url": "https://github.com/mees-robot-learning-course/ethz-course-2026/tree/main/hw4_reinforcement_learning"
  }
] as Homework[],
};

export function findLecture(n: number): Lecture | undefined {
  return ROBOT_LEARNING.lectures.find((l) => l.n === n);
}
