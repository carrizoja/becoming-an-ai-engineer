import type { Locale } from './catalog';

const en = {
  siteTitle: 'Becoming an AI Engineer',
  homeIntro: 'Hands-on foundations for fullstack engineers learning AI engineering in public.',
  learningInPublicHeading: 'Learning in public',
  learningInPublicLead:
    'I am not an AI expert teaching from the summit. I am a fullstack engineer becoming an AI engineer one module at a time, and I write each lesson right after building its project.',
  learningInPublicProof:
    'Every lesson links to working code you can run for free with Ollama, so you can check the work instead of taking my word for it. When I get something wrong, the fix happens in the open.',
  courseModulesHeading: 'Course Modules',
  modulePrefix: 'Module',
  lessonsHeading: 'Lessons',
  breadcrumbsLabel: 'Breadcrumbs',
  courseHomeLabel: 'Course Home',
  lessonSequenceLabel: 'Lesson sequence',
  previousLessonLabel: 'Previous lesson',
  nextLessonLabel: 'Next lesson',
  skipToContent: 'Skip to main content',
  primaryNavLabel: 'Primary',
  curriculumNavLink: 'Curriculum',
  otherLanguageName: 'Español',
  translationPendingNotice:
    'The translation of this lesson is not available yet. Showing the original English version.',
  translationOutdatedNotice: 'The English version of this lesson is newer than this translation.',
  readEnglishVersion: 'Read the English version',
  progressLessonLabel: 'Lesson progress',
  progressMarkComplete: 'Mark as complete',
  progressCompleted: 'Completed ✓',
  progressUndo: 'Undo',
  progressUnavailable: 'Your progress cannot be saved in this browser.',
  progressNavLink: 'My progress',
  progressPageTitle: 'My progress',
  progressIntro: 'The lessons you have marked as complete, for the whole course and for each module.',
  progressBrowserOnlyNote:
    'Your progress is kept in this browser only. It is never sent anywhere, and it does not follow you to another browser or device.',
  progressNoScript: 'Turn on JavaScript to see your progress.',
  progressOverallLabel: 'Course progress',
  progressLessonsCount: '{completed} of {total} lessons completed',
  progressModuleCount: '{completed} of {total}',
  progressContinue: 'Continue',
  progressCourseComplete: 'You have completed every lesson in the course.',
  progressModulesHeading: 'By module',
  progressReset: 'Reset progress',
  progressResetConfirmTitle: 'Reset all progress?',
  progressResetConfirmBody: 'Every lesson will be shown as not completed. This cannot be undone.',
  progressResetConfirm: 'Reset',
  progressResetCancel: 'Cancel',
  progressCompletedMark: 'Completed',
  progressLessonTotal: '{total} lessons',
  playgroundHeading: 'Try it',
  playgroundProviderLabel: 'Provider',
  playgroundModelLabel: 'Model',
  playgroundPromptLabel: 'Prompt',
  playgroundRun: 'Run',
  playgroundRunning: 'Running…',
  playgroundStop: 'Stop',
  playgroundResponseLabel: 'Response',
  playgroundApiKeyLabel: 'API key',
  playgroundClearKey: 'Clear key',
  playgroundKeyNotice:
    'Your key is kept only in this browser tab (sessionStorage) and sent only to {provider}. It is deleted when you close the tab.',
  errorInvalidKey: 'The provider rejected your API key. Check that it is correct and active.',
  errorRateLimit:
    'The provider is rate limiting your requests. Wait a moment and try again, or check your plan limits.',
  errorModelNotFound: 'The provider does not know model "{model}". Check the model name.',
  errorOllamaModelNotFound: 'Ollama does not have model "{model}" yet. Download it with:',
  errorNetwork: 'Could not reach the provider. Check your internet connection and try again.',
  errorProvider: 'The provider returned an error. Try again in a moment.',
  ollamaUnreachable: 'Could not reach Ollama on this computer.',
  ollamaStepStart: 'Install Ollama from ollama.com and start it:',
  ollamaStepPull: 'Download the model:',
  ollamaStepOrigin: 'Allow this site to call Ollama, then restart it:',
  ollamaStepBrowserPermission:
    'If your browser asks to let this site access devices on your local network, choose Allow.',
  useHostedProvider: 'Use a hosted provider with my own key',
  ragHeading: 'Retrieval playground',
  ragCorpusNote:
    'It searches the English text of the Module 0 and Module 1 lessons. Build the index once, then ask questions.',
  ragProvidersNote:
    'Only providers with an embeddings API are listed, so Anthropic is not available here.',
  ragBuildIndex: 'Build index',
  ragIndexing: 'Indexing {done} of {total} chunks…',
  ragIndexReady: '{count} chunks indexed from {sources} lessons.',
  ragSourcesLabel: 'Source lessons',
  ragIndexDiscarded:
    'You changed the provider, so the index was discarded. Build it again to ask questions.',
  ragQuestionLabel: 'Question',
  ragKLabel: 'Chunks to retrieve',
  ragAsk: 'Ask',
  ragAsking: 'Answering…',
  ragRetrievedLabel: 'Retrieved chunks',
  ragScoreLabel: 'Score',
  ragCitedLabel: 'Cited',
  ragAnswerLabel: 'Answer',
  ragNotInSources: 'The sources do not contain the answer to this question.',
  ragNoCitations:
    'The model did not cite any source, so this answer is not grounded in the retrieved chunks.',
  footerText: 'Open-source AI engineering curriculum built while learning in public.',
  footerCreatedBy: 'Created by',
  ogImageAlt: 'Becoming an AI Engineer, a free AI engineering course by José Carrizo',
  exerciseHeading: 'Hands-On Exercise',
  exerciseDescription: 'Run the companion exercise locally and inspect real model inputs and outputs.',
  exerciseAccessLabel: 'Supported LLM access paths:',
  exerciseLanguagesLabel: 'Languages:',
  exerciseServicesLabel: 'Requires:',
  exerciseRepoLinkText: 'Open exercise in public repository',
} as const;

export type UiStringKey = keyof typeof en;
export type UiStrings = Record<UiStringKey, string>;

const es: UiStrings = {
  siteTitle: 'Convirtiéndome en ingeniero de IA',
  homeIntro:
    'Fundamentos prácticos para ingenieros fullstack que aprenden ingeniería de IA en público.',
  learningInPublicHeading: 'Aprendiendo en público',
  learningInPublicLead:
    'No soy un experto en IA enseñando desde la cima. Soy un ingeniero fullstack que se está convirtiendo en ingeniero de IA, módulo a módulo, y escribo cada lección justo después de construir su proyecto.',
  learningInPublicProof:
    'Cada lección enlaza a código que funciona y que puedes ejecutar gratis con Ollama, así que puedes comprobar el trabajo en lugar de creer en mi palabra. Cuando me equivoque, la corrección se hará a la vista de todos.',
  courseModulesHeading: 'Módulos del curso',
  modulePrefix: 'Módulo',
  lessonsHeading: 'Lecciones',
  breadcrumbsLabel: 'Ruta de navegación',
  courseHomeLabel: 'Inicio del curso',
  lessonSequenceLabel: 'Secuencia de lecciones',
  previousLessonLabel: 'Lección anterior',
  nextLessonLabel: 'Siguiente lección',
  skipToContent: 'Saltar al contenido principal',
  primaryNavLabel: 'Principal',
  curriculumNavLink: 'Plan de estudios',
  otherLanguageName: 'English',
  translationPendingNotice:
    'La traducción al español de esta lección aún no está disponible. Se muestra la versión original en inglés.',
  translationOutdatedNotice:
    'La versión en inglés de esta lección es más reciente que esta traducción.',
  readEnglishVersion: 'Leer la versión en inglés',
  progressLessonLabel: 'Progreso de la lección',
  progressMarkComplete: 'Marcar como completada',
  progressCompleted: 'Completada ✓',
  progressUndo: 'Deshacer',
  progressUnavailable: 'No se puede guardar tu progreso en este navegador.',
  progressNavLink: 'Mi progreso',
  progressPageTitle: 'Mi progreso',
  progressIntro: 'Las lecciones que marcaste como completadas, en todo el curso y en cada módulo.',
  progressBrowserOnlyNote:
    'Tu progreso se guarda solo en este navegador. Nunca se envía a ningún sitio y no te acompaña a otro navegador ni dispositivo.',
  progressNoScript: 'Activa JavaScript para ver tu progreso.',
  progressOverallLabel: 'Progreso del curso',
  progressLessonsCount: '{completed} de {total} lecciones completadas',
  progressModuleCount: '{completed} de {total}',
  progressContinue: 'Continuar',
  progressCourseComplete: 'Completaste todas las lecciones del curso.',
  progressModulesHeading: 'Por módulo',
  progressReset: 'Reiniciar progreso',
  progressResetConfirmTitle: '¿Reiniciar todo el progreso?',
  progressResetConfirmBody: 'Todas las lecciones se mostrarán como no completadas. No se puede deshacer.',
  progressResetConfirm: 'Reiniciar',
  progressResetCancel: 'Cancelar',
  progressCompletedMark: 'Completada',
  progressLessonTotal: '{total} lecciones',
  playgroundHeading: 'Pruébalo',
  playgroundProviderLabel: 'Proveedor',
  playgroundModelLabel: 'Modelo',
  playgroundPromptLabel: 'Prompt',
  playgroundRun: 'Ejecutar',
  playgroundRunning: 'Ejecutando…',
  playgroundStop: 'Detener',
  playgroundResponseLabel: 'Respuesta',
  playgroundApiKeyLabel: 'Clave de API',
  playgroundClearKey: 'Borrar clave',
  playgroundKeyNotice:
    'Tu clave se guarda solo en esta pestaña del navegador (sessionStorage) y se envía únicamente a {provider}. Se borra al cerrar la pestaña.',
  errorInvalidKey: 'El proveedor rechazó tu clave de API. Comprueba que sea correcta y esté activa.',
  errorRateLimit:
    'El proveedor está limitando tus solicitudes. Espera un momento y vuelve a intentarlo, o revisa los límites de tu plan.',
  errorModelNotFound: 'El proveedor no conoce el modelo "{model}". Revisa el nombre del modelo.',
  errorOllamaModelNotFound: 'Ollama aún no tiene el modelo "{model}". Descárgalo con:',
  errorNetwork: 'No se pudo conectar con el proveedor. Revisa tu conexión a internet y vuelve a intentarlo.',
  errorProvider: 'El proveedor devolvió un error. Vuelve a intentarlo en un momento.',
  ollamaUnreachable: 'No se pudo conectar con Ollama en este equipo.',
  ollamaStepStart: 'Instala Ollama desde ollama.com e inícialo:',
  ollamaStepPull: 'Descarga el modelo:',
  ollamaStepOrigin: 'Permite que este sitio llame a Ollama y luego reinícialo:',
  ollamaStepBrowserPermission:
    'Si tu navegador pide permiso para que este sitio acceda a dispositivos de tu red local, elige Permitir.',
  useHostedProvider: 'Usar un proveedor alojado con mi propia clave',
  ragHeading: 'Playground de recuperación',
  ragCorpusNote:
    'Busca en el texto en inglés de las lecciones de los módulos 0 y 1. Construye el índice una vez y luego haz preguntas; puedes preguntar en español.',
  ragProvidersNote:
    'Solo aparecen proveedores con una API de embeddings, por eso Anthropic no está disponible aquí.',
  ragBuildIndex: 'Construir índice',
  ragIndexing: 'Indexando {done} de {total} fragmentos…',
  ragIndexReady: '{count} fragmentos indexados de {sources} lecciones.',
  ragSourcesLabel: 'Lecciones fuente',
  ragIndexDiscarded:
    'Cambiaste de proveedor, así que se descartó el índice. Vuelve a construirlo para hacer preguntas.',
  ragQuestionLabel: 'Pregunta',
  ragKLabel: 'Fragmentos a recuperar',
  ragAsk: 'Preguntar',
  ragAsking: 'Respondiendo…',
  ragRetrievedLabel: 'Fragmentos recuperados',
  ragScoreLabel: 'Puntaje',
  ragCitedLabel: 'Citado',
  ragAnswerLabel: 'Respuesta',
  ragNotInSources: 'Las fuentes no contienen la respuesta a esta pregunta.',
  ragNoCitations:
    'El modelo no citó ninguna fuente, así que esta respuesta no se apoya en los fragmentos recuperados.',
  footerText: 'Plan de estudios de ingeniería de IA de código abierto, creado aprendiendo en público.',
  footerCreatedBy: 'Creado por',
  ogImageAlt: 'Convirtiéndome en ingeniero de IA, un curso gratuito de ingeniería de IA de José Carrizo',
  exerciseHeading: 'Ejercicio práctico',
  exerciseDescription:
    'Ejecuta el ejercicio complementario en tu entorno y verifica el comportamiento del modelo.',
  exerciseAccessLabel: 'Rutas de acceso a LLM compatibles:',
  exerciseLanguagesLabel: 'Lenguajes:',
  exerciseServicesLabel: 'Requiere:',
  exerciseRepoLinkText: 'Abrir ejercicio en el repositorio público',
};

export const uiStrings: Record<Locale, UiStrings> = { en, es };

export function getUiStrings(locale: Locale): UiStrings {
  return uiStrings[locale];
}

export interface MissingUiKey {
  key: string;
  missingIn: string;
}

/** Lists every key that is absent or empty in at least one language. */
export function findMissingKeys(
  dictionaries: Record<string, Record<string, string>>
): MissingUiKey[] {
  const languages = Object.keys(dictionaries);
  const allKeys = new Set(languages.flatMap((lang) => Object.keys(dictionaries[lang])));
  const missing: MissingUiKey[] = [];

  for (const key of allKeys) {
    for (const lang of languages) {
      const value = dictionaries[lang][key];
      if (typeof value !== 'string' || value.trim() === '') {
        missing.push({ key, missingIn: lang });
      }
    }
  }

  return missing;
}
