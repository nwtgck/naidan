export const llamaCppBrowser__prefill = (): string => "入力を処理中";

export const llamaCppBrowser__profile = (): string => "推論プロファイル";

export const llamaCppBrowser__ready = (): string => "待機中";

export const llamaCppBrowser__refresh_models = (): string => "モデル一覧を更新";

export const llamaCppBrowser__release_runtime = (): string => "ランタイムのメモリを解放";

export const llamaCppBrowser__resident_model_limit_reached = (): string => "新しいモデルを読み込むための空きを作れませんでした。エンジンリソースでモデルを解放してから再試行してください。";

export const llamaCppBrowser__runs_in_your_browser = (): string => "ブラウザ内で実行";

export const llamaCppBrowser__runs_llama_cpp_in_the_browser_and_supports_many_gguf_models = (): string => "llama.cppをブラウザ内で実行するため、幅広いGGUFモデルに対応しています。";

export const llamaCppBrowser__size_not_checked = (): string => "容量未確認";

export const llamaCppBrowser__unavailable_feature = ({ feature }: { feature: string }): string => `利用できません: ${feature}`;

export const llamaCppBrowser__unavailable_in_standalone = (): string => "hosted版のみで利用できます。standalone版には推論ランタイムが含まれていません。";

export const llamaCppDiagnostics__chat_sampling = (): string => 'チャットのサンプリング';

export const llamaCppDiagnostics__context_tokens = (): string => "コンテキストのトークン数";

export const llamaCppDiagnostics__go_back = (): string => "戻る";

export const llamaCppDiagnostics__image_bf16_storage = (): string => "画像のBF16保存方式";

export const llamaCppDiagnostics__inference_diagnostics = (): string => "推論診断";

export const llamaCppDiagnostics__layer_embedding_placement = ({ placement }: { placement: 'gpu-resident' | 'file-backed' }): string => ({
  'gpu-resident': '層ごとの埋め込みを GPU メモリに常駐',
  'file-backed': '層ごとの埋め込みをファイルから参照',
})[placement];

export const llamaCppDiagnostics__open_diagnostics = (): string => "診断を開く";

export const llamaCppDiagnostics__profiling_requires_wasm64_profile = (): string => "GPUプロファイリングにはwasm64/JSPIの参照プロファイルが必要です。通常計測モードでautoまたはwebgpu-wasm64-jspiを選ぶか、設定をリセットしてください。";

export const llamaCppDiagnostics__reset_settings = (): string => "設定をリセット";

export const llamaCppDiagnostics__retry_url_update = (): string => "URLの更新を再試行";

export const llamaCppDiagnostics__runtime_default = (): string => "ランタイムの既定値（未指定）";

export const llamaCppDiagnostics__runtime_options = (): string => "ランタイム設定";

export const llamaCppDiagnostics__select_all_saved_models = (): string => "保存済みモデルをすべて選択";

export const llamaCppDiagnostics__select_search_results = (): string => "検索結果を選択";

export const llamaCppDiagnostics__settings_are_in_the_url = (): string => "変更した設定（メモやモデル名を含む）はURLに含まれます。共有する前に内容を確認してください。計測結果は含まれません。";

export const llamaCppDiagnostics__show_more_results = (): string => "結果をさらに表示";

export const llamaCppDiagnostics__starting_diagnostics_stops_cpp_engines = (): string => '診断を開始すると、llama.cpp、stable-diffusion.cpp、speech.cpp で実行中の推論を停止し、モデルを解放します。';

export const llamaCppDiagnostics__stop_and_go_back = (): string => "停止して戻る";

export const llamaCppDiagnostics__swa_cache_url_conflict = ({ parameters }: { parameters: string }): string => `SWA A/B と併用できない URL 設定があります。${parameters} を URL から削除するか、設定をリセットしてください。`;

export const llamaCppDiagnostics__url_update_failed = (): string => "URLを更新できませんでした。アドレスに現在の設定が反映されていません。";

export const llamaCppDiagnostics__use_global_memory_preference = (): string => 'グローバル設定を使う';

export const llamaCppPerformance__add_models = (): string => "モデルを追加";

export const llamaCppPerformance__advanced_conditions = (): string => "詳細な条件";

export const llamaCppPerformance__back_to_settings = (): string => "設定へ戻る";

export const llamaCppPerformance__checking_profiling_support = (): string => "GPUプロファイリングの対応状況を確認しています…";

export const llamaCppPerformance__clear_selection = (): string => "選択を解除";

export const llamaCppPerformance__compare_qwen4_optimization = (): string => 'Qwen4 の最適化';

export const llamaCppPerformance__completed_trials = (): string => "終了した試行";

export const llamaCppPerformance__copy_model_list = (): string => "選択中のモデル名をコピー";

export const llamaCppPerformance__creating_zip = (): string => "ZIPを作成しています…";

export const llamaCppPerformance__download_requested = (): string => "ダウンロードの開始を要求しました。結果はここから再度保存できます。";

export const llamaCppPerformance__elapsed_ms = (): string => "全体（ミリ秒）";

export const llamaCppPerformance__environment_notes = (): string => "環境・コミット・比較対象のメモ";

export const llamaCppPerformance__first_received_ms = (): string => "最初の受信（ミリ秒）";

export const llamaCppPerformance__fixed_image_measurement_help = (): string => "固定の512 × 512画像を入力し、最大32トークンを生成します。初回の画像リクエストと、プロジェクター読み込み後の実行を分けて記録します。画像入力に対応していないモデルは画像計測をスキップします。画像データはZIPに含めません。";

export const llamaCppPerformance__generation_tokens_per_second = (): string => "生成（token/秒）";

export const llamaCppPerformance__gpu_pass_time_ms = (): string => "観測したGPUパス時間（ms）";

export const llamaCppPerformance__gpu_profiling = (): string => "GPUプロファイリング";

export const llamaCppPerformance__gpu_profiling_help = (): string => "64ビットのWebGPU診断版でシェーダーの実行時間を測ります。計測負荷が加わるため、通常の速度集計からは除外します。";

export const llamaCppPerformance__image_input = (): string => '画像入力';

export const llamaCppPerformance__image_residency = ({ value }: { value: 'cold' | 'warm' }): string => ({ cold: '画像：初回の読み込み', warm: '画像：読み込み済み' }[value]);

export const llamaCppPerformance__image_skip_reason = ({ value }: { value: 'missing-projector' | 'native-no-vision' }): string => ({ 'missing-projector': '画像用projectorが設定されていないためスキップしました。', 'native-no-vision': '読み込んだprojectorが画像入力に対応していないためスキップしました。' }[value]);

export const llamaCppPerformance__initial_short_long_or_continuation = ({ value }: { value: 'initial' | 'short' | 'long' | 'continuation' | 'placement' | 'tool-call' | 'tool-continuation' }): string => ({ "placement": '演算配置の診断', "initial": "初回応答", "short": "常駐・短文", "long": "常駐・長文", "continuation": "会話への追加入力", 'tool-call': 'ツール呼び出し', 'tool-continuation': 'ツール結果後の応答' }[value]);

export const llamaCppPerformance__interrupt_current_and_continue = (): string => "現在の試行を中断して次へ";

export const llamaCppPerformance__interrupt_current_help = (): string => "中断しても途中結果は保存できます。依存する継続生成は飛ばし、次の独立した試行でモデルを再読み込みします。「計測を停止」は計測全体を終了します。";

export const llamaCppPerformance__interrupting_and_preparing_next = (): string => "中断処理・次の計測の準備中…";

export const llamaCppPerformance__keep_page_visible = (): string => "このタブを表示したまま実行してください。非表示をまたぐ試行は残しますが標準集計から除外し、次の試行は再表示まで待ちます。";

export const llamaCppPerformance__loading_models = (): string => "モデル一覧を読み込んでいます…";

export const llamaCppPerformance__long_context_result = ({ confirmed, input, capacity, kv }: { confirmed: boolean, input: string, capacity: string, kv: string }): string => `${confirmed ? "16Kデコードを確認" : "16Kデコードは未確認"} · 入力トークン ${input} · 実効コンテキスト ${capacity} · パディング込みKV行 ${kv}`;

export const llamaCppPerformance__maximum_output_tokens = (): string => "短文の出力上限（他のケースは少ない上限を使用）";

export const llamaCppPerformance__measure_both = (): string => "両方で計測";

export const llamaCppPerformance__measure_both_help = (): string => "共通の計測項目を、通常の64ビットWebGPU版、GPU診断版の順で実行します。各実行でモデルを読み込み直します。GPU診断版では時間がかかる場合があります。";

export const llamaCppPerformance__measure_saved_models = (): string => "保存済みモデルの読み込み・入力処理・生成速度を計測します。チャット履歴には保存せず、結果をZIPで持ち出せます。";

export const llamaCppPerformance__measurement_mode = (): string => "計測モード";

export const llamaCppPerformance__memory_and_context = (): string => "メモリとコンテキスト";

export const llamaCppPerformance__memory_and_context_details = (): string => "内訳を表示";

export const llamaCppPerformance__memory_and_context_metric = ({ metric }: { metric: 'webgpuEnd' | 'wasmEnd' | 'wasmMax' | 'context' | 'checkpoint' | 'weights' | 'state' | 'kv' | 'kvPart' | 'compute' | 'projector' | 'remaining' | 'input' | 'images' | 'reused' | 'outputLimit' | 'output' }): string => ({
  webgpuEnd: "WebGPU バッファ（終了時）",
  wasmEnd: "Wasm 線形メモリ（終了時）",
  wasmMax: "Wasm 線形メモリの観測最大値",
  context: "入力のコンテキスト使用量",
  checkpoint: "観測点",
  weights: "モデルの重み",
  state: "推論状態",
  kv: "KV キャッシュ",
  kvPart: "うち KV キャッシュ",
  compute: "計算用バッファ",
  projector: "モデルの投影器",
  remaining: "コンテキストの残り枠",
  input: "入力トークン",
  images: "画像入力トークン",
  reused: "再利用した入力トークン",
  outputLimit: "実際に適用された出力上限",
  output: "出力トークン",
}[metric]);

export const llamaCppPerformance__memory_checkpoints = (): string => "工程ごとのメモリ観測";

export const llamaCppPerformance__model_input = (): string => "モデル名またはIDを1行に1件";

export const llamaCppPerformance__model_input_help = (): string => "保存済みモデルの名前またはIDを複数貼り付けられます。Enterで追加、Shift+Enterで改行します。未保存のモデルは先に取り込んでください。入力からの自動ダウンロードは行いません。";

export const llamaCppPerformance__no_saved_models = (): string => "保存済みモデルがありません。設定へ戻ってモデルを追加してください。";

export const llamaCppPerformance__not_collected = (): string => "未取得";

export const llamaCppPerformance__notes_help = (): string => "Macの機種、電源モード、計測するソースのコミットなどを記録できます。アプリのバージョンだけでは変更差分を識別できません。";

export const llamaCppPerformance__open_speed_investigation = (): string => "速度調査を開く";

export const llamaCppPerformance__operation_diagnostic = (): string => "演算配置の情報を収集";

export const llamaCppPerformance__operation_diagnostic_help = (): string => "最大2トークンの診断を別に行い、演算の種類・形状と、取得できる場合はバッファの場所・WebGPU 対応状況を記録します。この診断では Qwen4 の先読みを使いません。速度集計からは除外し、演算別の所要時間や正確な CPU・GPU 使用率は測りません。";

export const llamaCppPerformance__output_preview = (): string => "出力プレビュー（直近の一部）";

export const llamaCppPerformance__partially_measured_capacity = ({ capacity }: { capacity: string }): string => `${capacity}（計測分）`;

export const llamaCppPerformance__per_request_timeout_minutes = (): string => "1回の生成の時間上限（分）";

export const llamaCppPerformance__planned_calls = ({ models, calls }: { models: number; calls: number }): string => `${models}モデル・準備を含む${calls}回の生成`;

export const llamaCppPerformance__preparation_or_measurement = ({ value }: { value: 'preparation' | 'measurement' }): string => ({ "preparation": "準備", "measurement": "測定" }[value]);

export const llamaCppPerformance__profile_checkpoint = ({ stage }: { stage: 'runtime-ready' | 'before-model-load' | 'model-loaded' | 'model-load-failed' | 'context-ready' | 'prefill-start' | 'prefill-complete' | 'decode' | 'generation-complete' | 'generation-interrupted' | 'generation-cleaned' | 'model-released' | 'runtime-released' | 'measurement-ended' | 'prefill' | 'checkpoint' | 'other' }): string => ({
  'runtime-ready': "ランタイム準備完了",
  'before-model-load': "モデル読み込み前",
  'model-loaded': "モデル読み込み完了",
  'model-load-failed': "モデル読み込み失敗",
  'context-ready': "コンテキスト準備完了",
  'prefill-start': "入力処理開始",
  'prefill-complete': "入力処理完了",
  decode: "生成処理",
  'generation-complete': "生成完了",
  'generation-interrupted': "生成中断",
  'generation-cleaned': "生成後の後処理完了",
  'model-released': "モデル解放",
  'runtime-released': "ランタイム解放",
  'measurement-ended': "計測終了",
  prefill: "入力処理",
  checkpoint: "キャッシュのチェックポイント",
  other: "その他",
}[stage]);

export const llamaCppPerformance__profiling_requires_hosted_mode = (): string => "GPUプロファイリングはHostedモードで利用できます。Standaloneモードには診断版のランタイムを同梱していません。";

export const llamaCppPerformance__profiling_runtime_not_installed = (): string => "現在のランタイムにはGPU診断版が含まれていません。診断用プロファイルを含むbrowser-inference-coreの成果物に更新すると利用できます。";

export const llamaCppPerformance__qwen4_comparison_uses_matched_sampling = (): string => "通常のテキスト比較では、チャットの既定のサンプリング設定を使い、両方の計測で乱数シードをそろえます。Qwen4 最適化がオンでも、先読みを使うかどうかは入力や実行条件によって変わります。";

export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'option-on' | 'option-off' | 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'compare-off-first' | 'compare-on-first' | 'using' | 'using-placement' | 'using-single-token' | 'using-lookahead' | 'off' | 'fallback' }) {
  return {
    'option-on': 'オン',
    'option-off': 'オフ',
    'checking': 'Qwen4 最適化の設定を確認中…',
    'planned-on': 'Qwen4 最適化はオンです（対応モデルのみ）',
    'planned-off': '今回の計測では Qwen4 最適化はオフです',
    'profile-unavailable': 'この実行プロファイルでは Qwen4 最適化はオフです',
    'compare-off-first': 'Qwen4 最適化を比較（オフ → オン）',
    'compare-on-first': 'Qwen4 最適化を比較（オン → オフ）',
    'using': 'このモデルでは Qwen4 最適化が有効です',
    'using-placement': 'Qwen4 のモデル最適化はオンです。この診断では先読みを使いません。',
    'using-single-token': 'Qwen4 最適化はオンです。先読みせずに1トークンずつ生成する方式を選びました。',
    'using-lookahead': 'Qwen4 最適化はオンです。先読みを使いました。',
    'off': 'Qwen4 最適化はオフ',
    'fallback': 'Qwen4 の通常経路',
  }[state];
}

export const llamaCppPerformance__refresh_models = (): string => "モデル一覧を更新";

export const llamaCppPerformance__remove_model = (): string => "削除";

export const llamaCppPerformance__repeats = (): string => "測定ブロックの回数";

export const llamaCppPerformance__replace_results_and_measure = (): string => "結果を置き換えて新しく計測";

export const llamaCppPerformance__result_details = (): string => "結果の詳細・集計除外理由";

export const llamaCppPerformance__results_are_memory_only = (): string => "結果はこのページを開いている間だけメモリ上に保持します。移動・再読み込みの前にZIPを保存してください。ZIPには計測用の入力・生成本文・思考過程・計測値が含まれます。";

export const llamaCppPerformance__runtime_profile = (): string => "実行方式";

export const llamaCppPerformance__save_partial_results_zip = (): string => "途中結果をZIPで保存";

export const llamaCppPerformance__save_zip = (): string => "結果をZIPで保存";

export const llamaCppPerformance__saved_models = (): string => "保存済みモデル";

export const llamaCppPerformance__search_models = (): string => "モデルを検索";

export const llamaCppPerformance__select_all = (): string => "表示中のモデルを全選択";

export const llamaCppPerformance__speed_investigation = (): string => "速度調査";

export const llamaCppPerformance__standard_measurement = (): string => "標準計測";

export const llamaCppPerformance__standard_measurement_help = (): string => "テキスト計測では、初回、短文、その続き、長文、同じ短文の順に測ります。ツール呼び出しとツール結果後の応答も調べます。計測用のツール呼び出しの生成は最大512トークンです。標準では演算の診断を別に1回追加します。";

export const llamaCppPerformance__standard_runtime_measurement_help = (): string => "GPUプロファイリングをせず、通常版のランタイムで生成速度と応答時間を測ります。";

export const llamaCppPerformance__start_measurement = (): string => "計測を開始";

export const llamaCppPerformance__stop_and_return_to_settings = (): string => "停止して設定へ戻る";

export const llamaCppPerformance__stop_measurement = (): string => "計測を停止";

export const llamaCppPerformance__stopping = (): string => "停止・実行環境を解放しています…";

export const llamaCppPerformance__text = (): string => 'テキスト';

export const llamaCppPerformance__trial_status = ({ value }: { value: 'running' | 'succeeded' | 'failed' | 'cancelled' | 'skipped' | 'interrupted' }): string => ({ "running": "実行中", "succeeded": "成功", "failed": "失敗", "cancelled": "中止", "skipped": "未実行", "interrupted": "中断" }[value]);

export const llamaCppPerformance__use_a_16k_long_context_trial = (): string => "16K長文コンテキストを計測する";

export const llamaCppPerformance__wait_for_other_work = (): string => "推論・取り込み・モデルのダウンロードが終わってから開始してください。";

export const llamaCppPerformance__waiting_for_visible_page = (): string => "ページの再表示を待っています";

export const llamaCppPerformance__webgpu_buffer_requests_since_previous_checkpoint = (): string => "前の観測点以降の WebGPU バッファ要求量";

export const llamaCppPerformance__webgpu_capacity_unavailable = ({ status }: { status: 'not_used' | 'unsupported' | 'unavailable' }): string => ({
  not_used: "WebGPU 未使用",
  unsupported: "計測非対応",
  unavailable: "取得できません",
}[status]);

export const llamaCppPerformance__workload = (): string => '計測対象';

export const modelGraphDefinitionRegistry__add_files = (): string => "ファイルから追加";

export const modelGraphDefinitionRegistry__architecture_is_already_in_use = (): string => "このアーキテクチャには使用中の定義があります。下の一覧で使用を解除してから登録してください。";

export const modelGraphDefinitionRegistry__changes_apply_to_the_next_request = (): string => "使用ルールは次のリクエストから全体に適用されます。チャット画面の操作は変わりません。選択した定義が使えない場合、標準実装に自動で戻ることはありません。";

export const modelGraphDefinitionRegistry__choose_one_definition_per_architecture = (): string => "同じアーキテクチャの定義が複数あります。使用するものを個別に登録してください。";

export const modelGraphDefinitionRegistry__clear_input = (): string => "入力をクリア";

export const modelGraphDefinitionRegistry__confirm_native_replacement = (): string => "標準実装の代わりに使用しますか？";

export const modelGraphDefinitionRegistry__copied = (): string => "コピーしました";

export const modelGraphDefinitionRegistry__copy_definitions = (): string => "定義をコピー";

export const modelGraphDefinitionRegistry__delete_definition = (): string => "定義を削除";

export const modelGraphDefinitionRegistry__delete_definition_question = (): string => "この定義と使用ルールを削除しますか？";

export const modelGraphDefinitionRegistry__discard_unsaved_model_graph_input = (): string => "モデル構造定義の入力、または接続設定に未保存の変更があります。破棄しますか？";

export const modelGraphDefinitionRegistry__download_json = (): string => "JSONをダウンロード";

export const modelGraphDefinitionRegistry__experimental_model_graph_definitions = (): string => "実験的なモデル構造定義";

export const modelGraphDefinitionRegistry__format_may_change_without_migration = (): string => "この形式は、互換性の維持や自動移行なしに変更されることがあります。定義と動作したNaidanのバージョンを保存してください。";

export const modelGraphDefinitionRegistry__input_changed_review_again = (): string => "入力が変更されました。内容を確認してから、もう一度操作してください。";

export const modelGraphDefinitionRegistry__native_replacement_changes_all_matching_requests = (): string => "対象モデルのすべてのリクエストと速度調査に適用されます。特定のチャットだけの設定ではありません。失敗した場合は標準実装へ切り替えず、生成を停止します。";

export const modelGraphDefinitionRegistry__no_definitions_registered = (): string => "登録済みの定義はありません";

export const modelGraphDefinitionRegistry__objects_can_span_multiple_lines = (): string => "複数のオブジェクトを続けて貼り付けられます。空白や改行で区切ることもできます。1行にまとめる必要はなく、配列では囲みません。";

export const modelGraphDefinitionRegistry__paste_multiple_json_objects = (): string => "JSONオブジェクトを貼り付け";

export const modelGraphDefinitionRegistry__preview = (): string => "入力内容の確認";

export const modelGraphDefinitionRegistry__read_only_registry = (): string => "登録内容を安全に読み込めるまで保存できません。保存済みのデータは置き換えていません。";

export const modelGraphDefinitionRegistry__register_and_use = (): string => "登録して使用";

export const modelGraphDefinitionRegistry__register_definitions = (): string => "すべて登録して使用";

export const modelGraphDefinitionRegistry__register_only = (): string => "登録のみ（使用しない）";

export const modelGraphDefinitionRegistry__registered = (): string => "登録済み";

export const modelGraphDefinitionRegistry__registered_definitions = (): string => "登録済みの定義";

export const modelGraphDefinitionRegistry__registration_enables_native_replacement = (): string => "登録時は、対象モデルの標準実装の代わりにこの定義を使用する設定になります。";

export const modelGraphDefinitionRegistry__reload_registry = (): string => "登録内容を再読み込み";

export const modelGraphDefinitionRegistry__replace_from_input = (): string => "入力内容で置き換え";

export const modelGraphDefinitionRegistry__replace_native_implementation = (): string => "標準実装の代わりにこの定義を使用";

export const modelGraphDefinitionRegistry__replacement_requires_new_approval = (): string => "定義を置き換えると、使用ルールは「登録のみ」に戻ります。新しい内容を確認してから、改めて使用ルールを設定してください。";

export const modelGraphDefinitionRegistry__session_only_storage = (): string => "この保存方法ではページを閉じると定義が消えます。Naidanを閉じる前にコピーしてください。";

export const modelGraphDefinitionRegistry__source = (): string => "定義の内容";

export const modelGraphDefinitionRegistry__unregistered = (): string => "未登録";

export const modelGraphDefinitionRegistry__usage_rule = (): string => "使用ルール";

export const modelGraphDefinitionRegistry__use_definition = (): string => "この定義を使用";

export const modelGraphDefinitionRegistry__use_registered_graphs_before_native_support = (): string => "JSONのモデル構造定義を登録し、対象モデルで使用する実装を選べます。定義はデータとして扱い、外部のJavaScriptは実行しません。";

export const modelGraphDefinitionRegistry__use_when_architecture_unknown = (): string => "標準実装がアーキテクチャ名に未対応の場合だけ使用";

export const naidanRpc__add_header = (): string => "ヘッダーを追加";

export const naidanRpc__apply_methods = (): string => "提供設定を適用";

export const naidanRpc__chat = (): string => "チャット推論提供";

export const naidanRpc__check_stop_again = (): string => "停止を再確認";

export const naidanRpc__checking_response = (): string => "応答を確認中";

export const naidanRpc__checking_stop_status = (): string => "RPC接続の停止状況を確認しています…";

export const naidanRpc__choose_connection = (): string => "保存済みの接続を選択";

export const naidanRpc__code = (): string => "両方の端末に同じ待ち合わせコードを入力";

export const naidanRpc__code_help = (): string => "このコードは接続の待ち合わせに使います。相手の確認は、電話など信頼できる別の手段で、両方の端末に表示される確認文字列を全文照合して行ってください。両方の端末で異なる役割を選んでください。";

export const naidanRpc__compare = (): string => "確認文字列を全文比較";

export const naidanRpc__compare_help = (): string => "電話など、信頼できる別の経路で全文を照合してください。すべて一致した場合だけ承認します。";

export const naidanRpc__connect = (): string => "接続する";

export const naidanRpc__connected = (): string => "接続済み";

export const naidanRpc__connecting = (): string => "接続中・相手の操作を待っています";

export const naidanRpc__connections = (): string => "接続一覧";

export const naidanRpc__disable = (): string => "Naidan RPCを無効にする";

export const naidanRpc__disabled = (): string => "Naidan RPCは無効です";

export const naidanRpc__disconnect = (): string => "切断する";

export const naidanRpc__disconnect_confirm = (): string => "この接続を利用中の処理もすべて停止します。切断しますか？";

export const naidanRpc__disconnected = (): string => "未接続";

export const naidanRpc__enable = (): string => "Naidan RPCを有効にする";

export const naidanRpc__enable_first = (): string => "開発者向け設定でNaidan RPCを有効にしてください。";

export const naidanRpc__failed = (): string => "操作に失敗しました。現在の接続状態と保存状態を確認してください。";

export const naidanRpc__feature_details = (): string => "Naidan RPCタブを表示します。有効にするだけでは接続や推論は開始しません。";

export const naidanRpc__forget = (): string => "保存した接続を削除";

export const naidanRpc__forget_confirm = (): string => "この接続を削除し、実行中の呼出しを停止しますか？";

export const naidanRpc__header_name = (): string => "ヘッダー名";

export const naidanRpc__header_value = (): string => "値（非表示）";

export const naidanRpc__headers = (): string => "リクエストヘッダー";

export const naidanRpc__images = (): string => "画像生成提供";

export const naidanRpc__initiator = (): string => "接続を開始する側";

export const naidanRpc__label = (): string => "表示名（任意）";

export const naidanRpc__manage = (): string => "Naidan RPC設定を開く";

export const naidanRpc__matches = (): string => "全文が一致している";

export const naidanRpc__methods_empty = (): string => "明示的に有効にするまで、相手に提供する機能はありません。";

export const naidanRpc__methods_pending = (): string => "変更を保存できていません。停止する設定は反映済みで、追加する機能は有効になっていません。";

export const naidanRpc__native_unavailable = (): string => "このビルドでは相手の推論を利用できますが、ローカル推論を提供することはできません。";

export const naidanRpc__new_calls_blocked_waiting_for_completion = (): string => "新しい呼び出しを停止しました。実行中の処理の終了を待っています。";

export const naidanRpc__new_connection = (): string => "新しい相手と接続";

export const naidanRpc__no_connections = (): string => "保存済みの接続がありません。Naidan RPCタブで接続を登録してください。";

export const naidanRpc__provide = (): string => "相手に提供する機能";

export const naidanRpc__provide_help = (): string => "相手がこの端末を利用できる範囲です。自分が相手を利用できるかは、相手側の設定で決まります。";

export const naidanRpc__refresh = (): string => "保存済みの接続を再読み込み";

export const naidanRpc__reject = (): string => "接続しない";

export const naidanRpc__remember = (): string => "次回からもこの相手を信頼し、接続設定を保存";

export const naidanRpc__remember_help = (): string => "接続できました。保存は任意です。保存しても自動接続や提供機能の追加は行いません。";

export const naidanRpc__remove_header = (): string => "ヘッダーを削除";
