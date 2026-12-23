export const DeveloperInferenceWorkers__inference_workers = (): string => '推理工作线程';

export const DeveloperInferenceWorkers__stop_workers_for_this_engine = (): string => (
  '停止所选引擎在此标签页中的专用工作线程及已连接的共享工作线程。其他标签页中使用这些共享工作线程的任务也会中断。下次使用该引擎时，工作线程会自动启动。'
);

export const DeveloperInferenceWorkers__force_stop = (): string => '强制停止';

export const DeveloperInferenceWorkers__stopping = (): string => '正在停止…';

export const DeveloperInferenceWorkers__could_not_confirm_shutdown = (): string => '无法确认是否已停止。请重试。';
