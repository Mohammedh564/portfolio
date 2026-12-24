import { Languages, Layers, ScanText, type LucideIcon } from 'lucide-react'
import { github } from './bio'

export type Scene = {
  label: string
  title: string
  body: string
  arabic?: boolean
  letter?: 'A' | 'B'
  source?: string
}
type Example = { input: Scene; result: Scene }
export type Project = {
  id: string
  topic: string
  title: string
  icon: LucideIcon
  summary: string
  tech: string[]
  repo: string
  switchLabel: string
  process: Scene
  examples: [Example, Example]
}

const hrRepo = 'https://github.com/nour-hatem/Employee-Attrition-HR-Assistant'
const devices =
  hrRepo + '/blob/HEAD/data/hr_documents/sample/basecamp-handbook/managing-work-devices.md'

export const projects: Project[] = [
  {
    id: 'hr-assistant',
    topic: 'Retrieval',
    title: 'AI-Powered HR Assistant',
    icon: Layers,
    summary:
      'I contributed to the retrieval-augmented generation (RAG) pipeline for our team’s HR assistant. It finds relevant handbook passages and returns their sources so employees can check the answer.',
    tech: ['ChromaDB', 'LangGraph', 'Gemini'],
    repo: hrRepo,
    switchLabel: 'Switch question',
    process: {
      label: 'Retrieval',
      title: 'Search the handbook',
      body: 'Gemini chooses the search tool in a LangGraph workflow. ChromaDB finds the closest passages and returns them with their sources.',
    },
    examples: [
      {
        input: {
          label: 'Question',
          title: '“Can I keep company code on my personal laptop?”',
          body: 'The answer depends on the company’s device policy. This example uses the sample handbook in the repository.',
        },
        result: {
          label: 'Answer',
          title: 'Use a work device.',
          body: 'The sample handbook says company code must stay on a work device, even if a personal laptop is available.',
          source: devices,
        },
      },
      {
        input: {
          label: 'Question',
          title: '“What laptop will I get when I join?”',
          body: 'The assistant needs the onboarding policy in the sample handbook.',
        },
        result: {
          label: 'Answer',
          title: 'A new Mac.',
          body: 'The first paragraph of the device policy says that each new employee receives a Mac.',
          source: devices,
        },
      },
    ],
  },
  {
    id: 'arabic-sentiment',
    topic: 'Language',
    title: 'Arabic Sentiment Analysis',
    icon: Languages,
    summary:
      'I fine-tuned AraBERT with LoRA to classify Arabic reviews as positive, neutral, or negative. I compared it with a baseline, analyzed errors, and built a prediction API.',
    tech: ['AraBERT', 'LoRA', 'FastAPI'],
    repo: github + '/arabic-sentiment-analysis',
    switchLabel: 'Switch review',
    process: {
      label: 'Model',
      title: 'From text to tokens',
      body: 'The API cleans the review and splits it into tokens. AraBERT scores each of the three sentiment labels.',
    },
    examples: [
      {
        input: {
          label: 'Review',
          title: 'الخدمة ممتازة',
          arabic: true,
          body: '“The service is excellent.” The classifier receives this review in Arabic.',
        },
        result: {
          label: 'Illustrative result',
          title: 'Positive',
          body: 'The word “ممتازة” expresses praise. The prediction API returns the most likely label and a confidence score.',
        },
      },
      {
        input: {
          label: 'Review',
          title: 'التوصيل اتأخر والخدمة كانت سيئة',
          arabic: true,
          body: '“Delivery was late and the service was bad.” The classifier receives this review in Arabic.',
        },
        result: {
          label: 'Illustrative result',
          title: 'Negative',
          body: 'The reviewer complains about a delay and poor service. The prediction API returns a label and its confidence score.',
        },
      },
    ],
  },
  {
    id: 'letter-ocr',
    topic: 'Vision',
    title: 'Handwritten Letter OCR',
    icon: ScanText,
    summary:
      'A photo of a notebook page can include shadows and ruled lines. This project uses OpenCV to isolate a handwritten letter, then sends it to a MobileNetV2 classifier through a FastAPI gateway.',
    tech: ['PyTorch', 'OpenCV', 'RabbitMQ', 'Docker'],
    repo: github + '/OCR',
    switchLabel: 'Switch letter',
    process: {
      label: 'Preprocessing',
      title: 'Isolate the ink',
      body: 'OpenCV removes the horizontal lines, centers the letter and adds padding before the model reads it.',
    },
    examples: [
      {
        input: {
          label: 'Sample input',
          letter: 'A',
          title: 'A letter on lined paper',
          body: 'The horizontal rules overlap the strokes of the letter.',
        },
        result: {
          label: 'Illustrative result',
          title: 'Letter A',
          body: 'The classifier scores 26 possible letters. The gateway returns the prediction and sends a log event via RabbitMQ.',
        },
      },
      {
        input: {
          label: 'Sample input',
          letter: 'B',
          title: 'A letter on lined paper',
          body: 'The horizontal rules pass through both loops of the letter.',
        },
        result: {
          label: 'Illustrative result',
          title: 'Letter B',
          body: 'The classifier scores 26 possible letters. A separate service logs the prediction event from RabbitMQ.',
        },
      },
    ],
  },
]
