export const DeveloperInferenceWorkers__inference_workers = (): string => 'Inferenz-Worker';

export const DeveloperInferenceWorkers__stop_workers_for_this_engine = (): string => (
  'Beendet für die ausgewählte Engine die dedizierten Worker dieses Tabs und die verbundenen gemeinsamen Worker. Dadurch werden auch Aufgaben in anderen Tabs unterbrochen, die diese Worker nutzen. Die Worker starten bei der nächsten Nutzung der Engine automatisch.'
);

export const DeveloperInferenceWorkers__force_stop = (): string => 'Stopp erzwingen';

export const DeveloperInferenceWorkers__stopping = (): string => 'Wird beendet…';

export const DeveloperInferenceWorkers__could_not_confirm_shutdown = (): string => (
  'Das Beenden konnte nicht bestätigt werden. Versuche es erneut.'
);
