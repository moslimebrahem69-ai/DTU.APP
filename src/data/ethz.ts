/* ── ETH Zürich · قسم الكورسات ────────────────────────────────────────────
   كورسات مجموعة Computer Vision and Geometry Group اللي مادتها منشورة
   للعامة: السلايدات والتسجيلات والأوراق. الكورسات اللي مادتها على Moodle
   بس مش موجودة هنا. المحتوى إنجليزي زي ما هو، والشرح حواليه عربي،
   والتواريخ مش معروضة: الكورس بيتقرا بالترتيب مش بالتقويم. */

export type MaterialKind = 'video' | 'slides' | 'exercise' | 'solution' | 'code' | 'paper' | 'notes';
export type Material = { label: string; url: string; kind: MaterialKind };
export type Session = {
  n: number;
  title: string;
  titleAr: string;
  video: string | null;
  materials: Material[];
};
export type EthCourse = {
  slug: string;
  title: string;
  titleAr: string;
  lecturer: string;
  kind: 'course' | 'seminar';
  blurb: string;
  source: string;
  sessions: Session[];
  papers?: Material[];
};

export const ETH_COURSES: EthCourse[] = [
  {
    "slug": "3d-vision",
    "title": "3D Vision",
    "titleAr": "الرؤية ثلاثية الأبعاد",
    "lecturer": "Marc Pollefeys · Daniel Barath",
    "kind": "course",
    "blurb": "كورس ETH Zürich عن الرؤية ثلاثية الأبعاد: من نموذج الكاميرا والسمات، للبناء من الحركة و SLAM، لحد الستيريو متعدد المشاهدات وتوليد مشاهد جديدة.",
    "source": "https://cvg.ethz.ch/lectures/3D-vision/",
    "sessions": [
      {
        "n": 1,
        "title": "Introduction",
        "titleAr": "مقدمة",
        "video": "https://cvg.ethz.ch/lectures/3D-vision/assets/introduction_2022.mp4",
        "materials": [
          {
            "label": "المحاضرة مسجّلة",
            "url": "https://cvg.ethz.ch/lectures/3D-vision/assets/introduction_2022.mp4",
            "kind": "video"
          },
          {
            "label": "السلايدات",
            "url": "https://polybox.ethz.ch/index.php/s/WsFm4MZQH5xJFcC",
            "kind": "slides"
          }
        ]
      },
      {
        "n": 2,
        "title": "Geometry, Camera Model, Calibration",
        "titleAr": "الهندسة ونموذج الكاميرا والمعايرة",
        "video": "https://cvg.ethz.ch/lectures/3D-vision/assets/geometry_camera_models_calibration_2022.mp4",
        "materials": [
          {
            "label": "المحاضرة مسجّلة",
            "url": "https://cvg.ethz.ch/lectures/3D-vision/assets/geometry_camera_models_calibration_2022.mp4",
            "kind": "video"
          },
          {
            "label": "السلايدات",
            "url": "https://polybox.ethz.ch/index.php/s/sg7dgyzmboZzsT9",
            "kind": "slides"
          }
        ]
      },
      {
        "n": 3,
        "title": "Features, Tracking / Matching",
        "titleAr": "السمات والتتبع والمطابقة",
        "video": "https://cvg.ethz.ch/lectures/3D-vision/assets/features_tracking_matching_2022.mp4",
        "materials": [
          {
            "label": "المحاضرة مسجّلة",
            "url": "https://cvg.ethz.ch/lectures/3D-vision/assets/features_tracking_matching_2022.mp4",
            "kind": "video"
          },
          {
            "label": "السلايدات",
            "url": "https://polybox.ethz.ch/index.php/s/F8Maaqxqt3XKi4w",
            "kind": "slides"
          }
        ]
      },
      {
        "n": 4,
        "title": "Structure from Motion",
        "titleAr": "البناء من الحركة",
        "video": "https://cvg.ethz.ch/lectures/3D-vision/assets/structure_from_motion_2022.mp4",
        "materials": [
          {
            "label": "المحاضرة مسجّلة",
            "url": "https://cvg.ethz.ch/lectures/3D-vision/assets/structure_from_motion_2022.mp4",
            "kind": "video"
          },
          {
            "label": "السلايدات",
            "url": "https://polybox.ethz.ch/index.php/s/R6Do7LfJbikiZzr",
            "kind": "slides"
          }
        ]
      },
      {
        "n": 5,
        "title": "Dense Correspondence",
        "titleAr": "المراسلة الكثيفة: الستيريو والتدفق البصري",
        "video": "https://cvg.ethz.ch/lectures/3D-vision/assets/stereo_matching_dense_correspondence_2022.mp4",
        "materials": [
          {
            "label": "المحاضرة مسجّلة",
            "url": "https://cvg.ethz.ch/lectures/3D-vision/assets/stereo_matching_dense_correspondence_2022.mp4",
            "kind": "video"
          },
          {
            "label": "السلايدات",
            "url": "https://polybox.ethz.ch/index.php/s/XpCjG27z865EFG7",
            "kind": "slides"
          }
        ]
      },
      {
        "n": 6,
        "title": "Bundle Adjustment & SLAM",
        "titleAr": "ضبط الحزمة و SLAM",
        "video": "https://cvg.ethz.ch/lectures/3D-vision/assets/bundle_adjustment_2022.mp4",
        "materials": [
          {
            "label": "المحاضرة مسجّلة",
            "url": "https://cvg.ethz.ch/lectures/3D-vision/assets/bundle_adjustment_2022.mp4",
            "kind": "video"
          }
        ]
      },
      {
        "n": 7,
        "title": "Multi-View Stereo & Volumetric Modeling",
        "titleAr": "الستيريو متعدد المشاهدات والنمذجة الحجمية",
        "video": "https://cvg.ethz.ch/lectures/3D-vision/assets/multiview_stereo_volumetric_models_2022.mp4",
        "materials": [
          {
            "label": "المحاضرة مسجّلة",
            "url": "https://cvg.ethz.ch/lectures/3D-vision/assets/multiview_stereo_volumetric_models_2022.mp4",
            "kind": "video"
          }
        ]
      },
      {
        "n": 8,
        "title": "3D Modeling with Depth Sensors",
        "titleAr": "النمذجة ثلاثية الأبعاد بحساسات العمق",
        "video": null,
        "materials": [
          {
            "label": "السلايدات",
            "url": "https://polybox.ethz.ch/index.php/s/XiftaqMdpbTpqtP",
            "kind": "slides"
          },
          {
            "label": "السلايدات",
            "url": "https://polybox.ethz.ch/index.php/s/zF343PqpXrHK53Z",
            "kind": "slides"
          }
        ]
      },
      {
        "n": 9,
        "title": "Novel View Synthesis",
        "titleAr": "توليد مشاهد جديدة",
        "video": null,
        "materials": [
          {
            "label": "السلايدات",
            "url": "https://polybox.ethz.ch/index.php/s/SrmMkK9JaF9cZFS",
            "kind": "slides"
          }
        ]
      },
      {
        "n": 10,
        "title": "3D Scene Understanding",
        "titleAr": "فهم المشهد ثلاثي الأبعاد",
        "video": null,
        "materials": [
          {
            "label": "السلايدات",
            "url": "https://polybox.ethz.ch/index.php/s/ye3ACXkyQFmRXp3",
            "kind": "slides"
          }
        ]
      }
    ]
  },
  {
    "slug": "machine-perception",
    "title": "Machine Perception",
    "titleAr": "إدراك الآلة",
    "lecturer": "Manuel Kaufmann · Xi Wang · Marcel Buehler · Otmar Hilliges",
    "kind": "course",
    "blurb": "كورس ETH Zürich في التعلّم العميق للإدراك: الشبكات الالتفافية والتكرارية، والنماذج التوليدية من VAE لحد الانتشار، وتطبيقات على جسم الإنسان والمشاهد.",
    "source": "https://ait.ethz.ch/teaching/courses/2025-ss-machine-perception",
    "sessions": [
      {
        "n": 1,
        "title": "Deep Learning Introduction Class content & admin",
        "titleAr": "مقدمة في التعلّم العميق",
        "video": null,
        "materials": [
          {
            "label": "slides",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l01-Intro.pdf",
            "kind": "slides"
          }
        ]
      },
      {
        "n": 2,
        "title": "Training Neural Networks Backpropagation Feedforward Networks, Representation Learning",
        "titleAr": "تدريب الشبكات والانتشار العكسي",
        "video": null,
        "materials": [
          {
            "label": "slides pt. I",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l02a-Intro-NN.pdf",
            "kind": "slides"
          },
          {
            "label": "slides pt. II",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l02b-Function_Approximation_Backpropagation.pdf",
            "kind": "slides"
          },
          {
            "label": "Perceptron Visualization Notebook",
            "url": "https://colab.research.google.com/drive/1bycbm85pTwnL7Izw5WHpdvkA63rdedE6?usp=sharing",
            "kind": "code"
          },
          {
            "label": "slides",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/tutorials/2a_ImplementyourownMLP.pdf",
            "kind": "slides"
          },
          {
            "label": "XOR Notebook",
            "url": "https://colab.research.google.com/drive/1gVF32aNz81TDe3nnxluShsRzhcOwJ9ho?usp=sharing",
            "kind": "code"
          },
          {
            "label": "XOR Solutions",
            "url": "https://colab.research.google.com/drive/1ESGx2YB8q0No4rCxRyO2CuZizGKNcvr-?usp=sharing",
            "kind": "solution"
          },
          {
            "label": "Eye-Gaze Notebook",
            "url": "https://colab.research.google.com/drive/1f8HgYeHR7r9JhtgmCeOc5xWAlcgIAjkK?usp=sharing",
            "kind": "code"
          },
          {
            "label": "Eye-Gaze Solutions",
            "url": "https://colab.research.google.com/drive/1b9yHhzI0MOi5cAfJEEMBa09eqVv5Aosf?usp=sharing",
            "kind": "solution"
          },
          {
            "label": "slides",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/tutorials/2b_LinearRegressioninPyTorch.pdf",
            "kind": "slides"
          },
          {
            "label": "Linear Regression Notebook",
            "url": "https://colab.research.google.com/drive/113onB8fGx7Apto2OIA4YRKthYp29nSkE?usp=sharing",
            "kind": "code"
          },
          {
            "label": "exercise",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex2_instructions.pdf",
            "kind": "exercise"
          },
          {
            "label": "exercise solution",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex2_solutions.pdf",
            "kind": "solution"
          }
        ]
      },
      {
        "n": 3,
        "title": "Convolutional Neural Networks",
        "titleAr": "الشبكات الالتفافية",
        "video": null,
        "materials": [
          {
            "label": "slides pt. I",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l03a-CNN.pdf",
            "kind": "slides"
          },
          {
            "label": "slides pt. II",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l03b-CNN.pdf",
            "kind": "slides"
          },
          {
            "label": "RSVP",
            "url": "https://files.ait.ethz.ch/downloads/courses/2021-SS-Machine-Perception/downloads/reading_materials/RSVP.mp4",
            "kind": "notes"
          },
          {
            "label": "Cortical Neuron",
            "url": "https://files.ait.ethz.ch/downloads/courses/2021-SS-Machine-Perception/downloads/reading_materials/Cortical-Neuron.mp4",
            "kind": "notes"
          },
          {
            "label": "slides",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/tutorials/3_CNNPyTorch.pdf",
            "kind": "slides"
          },
          {
            "label": "CNN Notebook",
            "url": "https://colab.research.google.com/drive/1G1XJfqEz6k9rFNVTbtR5H1Lm5EXASFlV",
            "kind": "code"
          },
          {
            "label": "exercise",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex3_instructions.pdf",
            "kind": "exercise"
          },
          {
            "label": "exercise solution",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex3_solutions.pdf",
            "kind": "solution"
          },
          {
            "label": "exercise solution script",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex3_script.py",
            "kind": "solution"
          }
        ]
      },
      {
        "n": 4,
        "title": "Recurrent Neural Networks LSTM, GRU, Backpropagation through time",
        "titleAr": "الشبكات التكرارية",
        "video": null,
        "materials": [
          {
            "label": "slides",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l04-RNN.pdf",
            "kind": "slides"
          },
          {
            "label": "slides",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/tutorials/4_RNN.pdf",
            "kind": "slides"
          },
          {
            "label": "RNN Notebook",
            "url": "https://colab.research.google.com/drive/1cUbVzcXMCquf5xhfTOPnxIrqgxA1Lr8k",
            "kind": "code"
          },
          {
            "label": "exercise",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex4_instructions.pdf",
            "kind": "exercise"
          },
          {
            "label": "exercise solution",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex4_solutions.pdf",
            "kind": "solution"
          }
        ]
      },
      {
        "n": 5,
        "title": "Generative Models Pt. I: Latent Variable Models Variational Autoencoders, etc.",
        "titleAr": "النماذج التوليدية ١: المتغيرات الكامنة",
        "video": null,
        "materials": [
          {
            "label": "slides pt. I",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l05a-VAE.pdf",
            "kind": "slides"
          },
          {
            "label": "slides pt. II",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l05b-VAE.pdf",
            "kind": "slides"
          },
          {
            "label": "slides",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/tutorials/5_Regularization.pdf",
            "kind": "slides"
          },
          {
            "label": "exercise",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex5_vae_instructions.pdf",
            "kind": "exercise"
          },
          {
            "label": "exercise solution",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex5_vae_solutions.pdf",
            "kind": "solution"
          }
        ]
      },
      {
        "n": 6,
        "title": "Generative Models Pt. II: Autoregressive Models Nade, Made, PixelCNN, PixelRNN, WaveNet",
        "titleAr": "النماذج التوليدية ٢: النماذج الانحدارية الذاتية",
        "video": null,
        "materials": [
          {
            "label": "slides pt. I",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l06a-AR.pdf",
            "kind": "slides"
          },
          {
            "label": "slides pt. II",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l06b-AR.pdf",
            "kind": "slides"
          },
          {
            "label": "slides",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/tutorials/6_Optimization.pdf",
            "kind": "slides"
          },
          {
            "label": "exercise",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex6_ar_instructions.pdf",
            "kind": "exercise"
          },
          {
            "label": "exercise solution",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex6_ar_solutions.pdf",
            "kind": "solution"
          }
        ]
      },
      {
        "n": 7,
        "title": "Generative Models Pt. III: Implicit Models Generative Adversarial Networks & Co",
        "titleAr": "النماذج التوليدية ٣: الشبكات الخصومية",
        "video": null,
        "materials": [
          {
            "label": "slides Pt. I",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l07a-GAN.pdf",
            "kind": "slides"
          },
          {
            "label": "slides Pt. II",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l07b-GAN.pdf",
            "kind": "slides"
          },
          {
            "label": "slides",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/tutorials/7_Cluster.pdf",
            "kind": "slides"
          },
          {
            "label": "exercise",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex7_gan_instructions.pdf",
            "kind": "exercise"
          },
          {
            "label": "exercise solution",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex7_gan_solutions.pdf",
            "kind": "solution"
          }
        ]
      },
      {
        "n": 8,
        "title": "Generative Models Pt. IV: Normalizing Flows and Invertible Neural Networks",
        "titleAr": "النماذج التوليدية ٤: التدفقات المعيارية",
        "video": null,
        "materials": [
          {
            "label": "slides Pt. I",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l08a-NF.pdf",
            "kind": "slides"
          },
          {
            "label": "slides Pt. II",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l08b-NF.pdf",
            "kind": "slides"
          },
          {
            "label": "slides",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/tutorials/8_BackpropCNN.pdf",
            "kind": "slides"
          },
          {
            "label": "exercise",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex8_nf_instructions.pdf",
            "kind": "exercise"
          },
          {
            "label": "exercise solution",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex8_nf_solutions.pdf",
            "kind": "solution"
          }
        ]
      },
      {
        "n": 9,
        "title": "Generative Models Pt. V: Diffusion Models and Foundation Models",
        "titleAr": "النماذج التوليدية ٥: نماذج الانتشار",
        "video": null,
        "materials": [
          {
            "label": "slides Pt. I",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l09a-DM.pdf",
            "kind": "slides"
          },
          {
            "label": "slides Pt. II",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l09b-DMFM.pdf",
            "kind": "slides"
          },
          {
            "label": "slides RNN&VAE",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/tutorials/9_RNNandVAE.pdf",
            "kind": "slides"
          },
          {
            "label": "exercise",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex9_dm_instructions.pdf",
            "kind": "exercise"
          },
          {
            "label": "exercise solution",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex9_dm_solutions.pdf",
            "kind": "solution"
          }
        ]
      },
      {
        "n": 12,
        "title": "Parametric Human Body Models",
        "titleAr": "نماذج جسم الإنسان البارامترية",
        "video": null,
        "materials": [
          {
            "label": "slides Pt. I",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l10a-PBM.pdf",
            "kind": "slides"
          },
          {
            "label": "slides Pt. II",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l10b-PBM.pdf",
            "kind": "slides"
          },
          {
            "label": "slides AR&NF",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/tutorials/10_ARandNF.pdf",
            "kind": "slides"
          },
          {
            "label": "exercise",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex10_pbm_instructions.pdf",
            "kind": "exercise"
          },
          {
            "label": "exercise solution",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex10_pbm_solutions.pdf",
            "kind": "solution"
          }
        ]
      },
      {
        "n": 13,
        "title": "Egocentric CV",
        "titleAr": "الرؤية من منظور الشخص الأول",
        "video": null,
        "materials": [
          {
            "label": "slides Pt. I",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l11a-ECV.pdf",
            "kind": "slides"
          },
          {
            "label": "slides Pt. II",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l11b-ECV.pdf",
            "kind": "slides"
          },
          {
            "label": "slides GAN&Diffusion",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/tutorials/11_GANandDiffusion.pdf",
            "kind": "slides"
          }
        ]
      },
      {
        "n": 14,
        "title": "Implicit Surfaces and Neural Radiance Fields",
        "titleAr": "الأسطح الضمنية ومجالات الإشعاع العصبية",
        "video": null,
        "materials": [
          {
            "label": "slides Pt.I",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l12a-NIR.pdf",
            "kind": "slides"
          },
          {
            "label": "slides Pt.II",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/lectures/2025-MP-l12b-NIR.pdf",
            "kind": "slides"
          },
          {
            "label": "slides NIR",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/tutorials/12_NIR.pdf",
            "kind": "slides"
          },
          {
            "label": "exercise",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex11_NIR_instructions.pdf",
            "kind": "exercise"
          },
          {
            "label": "exercise solutions",
            "url": "https://files.ait.ethz.ch/downloads/courses/2025-SS-Machine-Perception/downloads/exercises/ex11_NIR_solutions.pdf",
            "kind": "solution"
          }
        ]
      }
    ]
  },
  {
    "slug": "embodied-intelligence",
    "title": "Advanced Topics in Embodied Intelligence",
    "titleAr": "الذكاء المتجسّد: مواضيع متقدمة",
    "lecturer": "ETH Zürich · CVG",
    "kind": "seminar",
    "blurb": "سيمينار ETH Zürich عن الذكاء المتجسّد: ورقة كل جلسة، من التعلّم بالمحاكاة والتحكم، لنماذج الرؤية واللغة والحركة.",
    "source": "https://cvg.ethz.ch/lectures/Embodied-Intelligence/",
    "sessions": [
      {
        "n": 1,
        "title": "Paper discussion",
        "titleAr": "مناقشة ورقة",
        "video": null,
        "materials": [
          {
            "label": "Sim-to-Real Reinforcement Learning for Vision-Based Dexterous Manipulation on Humanoids",
            "url": "https://arxiv.org/pdf/2502.20396",
            "kind": "paper"
          }
        ]
      },
      {
        "n": 2,
        "title": "Paper discussion",
        "titleAr": "مناقشة ورقة",
        "video": null,
        "materials": [
          {
            "label": "RoCo: Dialectic Multi-Robot Collaboration with Large Language Models",
            "url": "https://arxiv.org/pdf/2307.04738",
            "kind": "paper"
          },
          {
            "label": "ورقة الجلسة",
            "url": "https://arxiv.org/pdf/2406.08545?",
            "kind": "paper"
          }
        ]
      },
      {
        "n": 3,
        "title": "Paper discussion",
        "titleAr": "مناقشة ورقة",
        "video": null,
        "materials": [
          {
            "label": "ورقة الجلسة",
            "url": "https://arxiv.org/pdf/2406.10721?",
            "kind": "paper"
          }
        ]
      },
      {
        "n": 4,
        "title": "Paper discussion",
        "titleAr": "مناقشة ورقة",
        "video": null,
        "materials": [
          {
            "label": "MolmoAct: Action Reasoning Models that can Reason in Space",
            "url": "https://arxiv.org/pdf/2508.07917",
            "kind": "paper"
          },
          {
            "label": "Humanoid Locomotion as Next Token Prediction",
            "url": "https://proceedings.neurips.cc/paper_files/paper/2024/file/90afd20dc776bc8849c31d61a0763a0b-Paper-Conference.pdf",
            "kind": "paper"
          }
        ]
      },
      {
        "n": 5,
        "title": "Paper discussion",
        "titleAr": "مناقشة ورقة",
        "video": null,
        "materials": [
          {
            "label": "ورقة الجلسة",
            "url": "https://openreview.net/pdf?id=HxVWLNWG4J",
            "kind": "paper"
          }
        ]
      },
      {
        "n": 6,
        "title": "Paper discussion",
        "titleAr": "مناقشة ورقة",
        "video": null,
        "materials": [
          {
            "label": "General Intelligence Requires Reward-based Pretraining",
            "url": "https://arxiv.org/abs/2502.19402",
            "kind": "paper"
          },
          {
            "label": "FORGE: Force-Guided Exploration for Robust Contact-Rich Manipulation under Uncertainty",
            "url": "https://arxiv.org/pdf/2408.04587",
            "kind": "paper"
          }
        ]
      },
      {
        "n": 7,
        "title": "Paper discussion",
        "titleAr": "مناقشة ورقة",
        "video": null,
        "materials": [
          {
            "label": "Unified Video Action Model",
            "url": "https://arxiv.org/pdf/2503.00200",
            "kind": "paper"
          },
          {
            "label": "ورقة الجلسة",
            "url": "https://arxiv.org/pdf/2502.01600?",
            "kind": "paper"
          }
        ]
      },
      {
        "n": 8,
        "title": "Paper discussion",
        "titleAr": "مناقشة ورقة",
        "video": null,
        "materials": [
          {
            "label": "Does Spatial Cognition Emerge in Frontier Models?",
            "url": "https://arxiv.org/pdf/2410.06468",
            "kind": "paper"
          }
        ]
      },
      {
        "n": 9,
        "title": "Paper discussion",
        "titleAr": "مناقشة ورقة",
        "video": null,
        "materials": [
          {
            "label": "Precise Manipulation with Efficient Online RL",
            "url": "https://www.pi.website/download/rlt.pdf",
            "kind": "paper"
          }
        ]
      }
    ]
  },
  {
    "slug": "deep-learning-seminar",
    "title": "Seminar: Deep Learning for Computer Vision",
    "titleAr": "سيمينار: التعلّم العميق للرؤية",
    "lecturer": "ETH Zürich · CVG",
    "kind": "seminar",
    "blurb": "قائمة أوراق السيمينار: اثنتان وعشرون ورقة تبدأ من AlexNet و ResNet وتوصل لـ ViT و NeRF و Gaussian Splatting و OpenVLA.",
    "source": "https://cvg.ethz.ch/lectures/Deep-Learning/",
    "papers": [
      {
        "label": "ImageNet Classification with Deep Convolutional Neural Networks",
        "url": "https://arxiv.org/abs/1409.0575",
        "kind": "paper"
      },
      {
        "label": "Deep residual learning for image recognition",
        "url": "https://arxiv.org/abs/1512.03385",
        "kind": "paper"
      },
      {
        "label": "Attention Is All You Need",
        "url": "https://arxiv.org/abs/1706.03762",
        "kind": "paper"
      },
      {
        "label": "Swin Transformer: Hierarchical Vision Transformer using Shifted Windows",
        "url": "https://openaccess.thecvf.com/content/ICCV2021/papers/Liu_Swin_Transformer_Hierarchical_Vision_Transformer_Using_Shifted_Windows_ICCV_2021_paper.pdf",
        "kind": "paper"
      },
      {
        "label": "Dropout: a simple way to prevent neural networks from overfitting",
        "url": "https://arxiv.org/abs/1207.0580",
        "kind": "paper"
      },
      {
        "label": "RoFormer: Enhanced Transformer with Rotary Position Embedding",
        "url": "https://arxiv.org/abs/2104.09864",
        "kind": "paper"
      },
      {
        "label": "U-Net: Convolutional Networks for Biomedical Image Segmentation",
        "url": "https://arxiv.org/abs/1505.04597",
        "kind": "paper"
      },
      {
        "label": "Vision Transformers for Dense Prediction",
        "url": "https://openaccess.thecvf.com/content/ICCV2021/html/Ranftl_Vision_Transformers_for_Dense_Prediction_ICCV_2021_paper.html",
        "kind": "paper"
      },
      {
        "label": "What Uncertainties Do We Need in Bayesian Deep Learning for Computer Vision?",
        "url": "https://arxiv.org/abs/1703.04977",
        "kind": "paper"
      },
      {
        "label": "Deep Image Prior",
        "url": "https://openaccess.thecvf.com/content_cvpr_2018/papers/Ulyanov_Deep_Image_Prior_CVPR_2018_paper.pdf",
        "kind": "paper"
      },
      {
        "label": "Emerging Properties in Self-Supervised Vision Transformers (DINO)",
        "url": "https://arxiv.org/abs/2104.14294",
        "kind": "paper"
      },
      {
        "label": "Learning Transferable Visual Models From Natural Language Supervision",
        "url": "https://arxiv.org/abs/2103.00020",
        "kind": "paper"
      },
      {
        "label": "You only look once: Unified, real-time object detection",
        "url": "https://arxiv.org/abs/1506.02640",
        "kind": "paper"
      },
      {
        "label": "DUSt3R: Geometric 3D Vision Made Easy",
        "url": "https://arxiv.org/abs/2203.01914",
        "kind": "paper"
      },
      {
        "label": "Unpaired Image-to-Image Translation using Cycle-Consistent Adversarial Networks",
        "url": "https://arxiv.org/abs/1703.10593",
        "kind": "paper"
      },
      {
        "label": "Denoising Diffusion Probabilistic Models",
        "url": "https://arxiv.org/abs/2006.11239",
        "kind": "paper"
      },
      {
        "label": "NeRF: Representing Scenes as Neural Radiance Fields for View Synthesis",
        "url": "https://arxiv.org/abs/2003.08934",
        "kind": "paper"
      },
      {
        "label": "3D Gaussian Splatting for Real-Time Radiance Field Rendering",
        "url": "https://arxiv.org/abs/2308.04079",
        "kind": "paper"
      },
      {
        "label": "SuperPoint: Self-Supervised Interest Point Detection and Description",
        "url": "https://arxiv.org/abs/1712.07629",
        "kind": "paper"
      },
      {
        "label": "NetVLAD: CNN architecture for weakly supervised place recognition",
        "url": "https://arxiv.org/abs/1511.07247",
        "kind": "paper"
      },
      {
        "label": "OpenVLA: An Open-Source Vision-Language-Action Model",
        "url": "https://arxiv.org/pdf/2406.09246",
        "kind": "paper"
      },
      {
        "label": "Visual Instruction Tuning (LLaVA)",
        "url": "https://arxiv.org/pdf/2304.08485",
        "kind": "paper"
      }
    ]
  }
];

export function findEthCourse(slug: string | undefined): EthCourse | undefined {
  return ETH_COURSES.find((c) => c.slug === slug);
}

export function findEthSession(course: EthCourse, n: number): Session | undefined {
  return course.sessions.find((s) => s.n === n);
}
