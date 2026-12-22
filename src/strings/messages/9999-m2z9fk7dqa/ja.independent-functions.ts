export const ChatGroupSettingsPanel__chat_group_settings = (): string => "チャットグループの設定";

export const ChatGroupSettingsPanel__close = (): string => "閉じる";

export const ChatGroupSettingsPanel__model = (): string => "モデル";

export const ChatGroupSettingsPanel__overridden_in_this_chat = (): string => "このチャットで個別設定している項目";

export const ChatPaneHeader__chat_group_settings = (): string => "チャットグループの設定";

export const ChatPreparationProgress__preparing_model = (): string => "モデルを準備中";

export const ChatPreparationProgress__starting_runtime = (): string => "実行環境を起動中";

export const ChatPreparationProgress__loading_image_model = (): string => "画像用モデルを読み込み中";

export const ChatPreparationProgress__preparing_for_inference = (): string => "推論の準備中";

export const ChatPreparationProgress__preparing_outputs = (): string => "出力用メモリを確保中";

export const ChatPreparationProgress__preparing_cache = (): string => "モデルのキャッシュを準備中";

export const ChatPreparationProgress__preparing_graph = (): string => "計算グラフを準備中";

export const ChatPreparationProgress__loading_additional_weights = (): string => "追加の重みを転送中";

export const ChatPreparationProgress__runtime_startup = (): string => "実行環境の起動";

export const ChatPreparationProgress__model_loading = (): string => "モデルの読み込み";

export const ChatPreparationProgress__image_model = (): string => "画像用モデルの読み込み";

export const ChatPreparationProgress__inference_setup = (): string => "推論の準備";

export const ChatPreparationProgress__this_companion_model_lets_the_language_model_read_images = (): string => "画像を読み取るための補助モデルです。";

export const ChatPreparationProgress__adjusting_settings_and_retrying = (): string => "設定を調整して再試行中";

export const ChatPreparationProgress__details = (): string => "詳細";

export const ChatPreparationProgress__pending = (): string => "待機中";

export const ChatPreparationProgress__completed = (): string => "完了";

export const ChatPreparationProgress__duration_elapsed = ({ duration }: { duration: string }): string => `${duration}経過`;

export const ChatPreparationProgress__minutes_seconds = ({ minutes, seconds }: { minutes: number, seconds: number }): string => `${minutes} 分 ${seconds} 秒`;

export const ChatPreparationProgress__seconds = ({ value }: { value: number }): string => `${value} 秒`;

export const ModelActivity__all_engines = (): string => "ブラウザ内の全エンジン";

export const ModelActivity__another_tab = (): string => "別のタブ";

export const ModelActivity__automatic = (): string => "自動";

export const ModelActivity__back = (): string => "戻る";

export const ModelActivity__by_engine = (): string => "個別に設定";

export const ModelActivity__by_model = (): string => "モデル別の内訳";

export const ModelActivity__close = (): string => "閉じる";

export const ModelActivity__could_not_unload = (): string => "モデルを解放できませんでした。";

export const ModelActivity__custom = (): string => "指定する";

export const ModelActivity__device_memory = ({ device }: { device: string }): string => `${device} メモリ`;

export const ModelActivity__generating = (): string => "生成中";

export const ModelActivity__image_generation = (): string => "画像生成";

export const ModelActivity__language_model = (): string => "言語モデル";

export const ModelActivity__loading = (): string => "読み込み中";

export const ModelActivity__measured_buffers = (): string => "計測できたモデルのバッファのみを集計します。ダッシュは未計測です。";

export const ModelActivity__memory = (): string => "メモリ";

export const ModelActivity__memory_targets = (): string => "メモリ使用量の目安";

export const ModelActivity__model = (): string => "モデル";

export const ModelActivity__model_usage = (): string => "モデルの使い方";

export const ModelActivity__models = (): string => "モデル";

export const ModelActivity__models_and_memory = (): string => "モデルとメモリ";

export const ModelActivity__no_models_loaded = (): string => "読み込み済みのモデルはありません。";

export const ModelActivity__per_worker = (): string => "ワーカーごとのモデル数";

export const ModelActivity__processing_prompt = (): string => "プロンプト処理中";

export const ModelActivity__releasing = (): string => "解放待ち";

export const ModelActivity__release = (): string => "解放";

export const ModelActivity__retention_and_execution = (): string => "保持と実行の設定";

export const ModelActivity__running = (): string => "実行中";

export const ModelActivity__save = (): string => "保存";

export const ModelActivity__shared = (): string => "タブ間で共有";

export const ModelActivity__sharing_across_tabs = (): string => "タブ間でのモデル共有";

export const ModelActivity__speech_recognition = (): string => "音声認識";

export const ModelActivity__this_tab = (): string => "このタブ";

export const ModelActivity__unlimited = (): string => "無制限";

export const ModelActivity__unload_all = (): string => "すべて解放";

export const ModelActivity__unload_model = ({ name }: { name: string }): string => `${name} を解放`;

export const ModelActivity__unload_unused = (): string => "使用中を除いて解放";

export const ModelActivity__voice_chat = (): string => "音声会話";

export const ModelActivity__when_loading_exceeds_a_target = (): string => "新しいモデルの読み込みでメモリ使用量が目安を超える場合、使用していないモデルを最後に使った時点が古い順に解放します。新しいモデルだけで目安を超えても、読み込みは続けます。";

export const MessageItem__saving_or_sending_stops_the_current_operation = (): string => "保存または送信すると、進行中の処理を停止します。";
