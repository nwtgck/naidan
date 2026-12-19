export const ModelSelectorFileImport__empty_folder = (): string => "フォルダに選べるモデルが見つかりませんでした。";

export const ModelSelectorFileImport__folder_check_failed = (): string => "リンクしたフォルダのモデルを確認できませんでした。";

export const ModelSelectorFileImport__folder_link_failed = (): string => "フォルダをリンクできませんでした。";

export const ModelSelectorFileImport__import_failed = (): string => "モデルファイルを追加できませんでした。";

export const ModelSelectorFileImport__no_models = (): string => "追加できるモデルが見つかりませんでした。";

export const ModelSelectorFileImport__skipped_files = ({ count }: { count: number }): string => `追加できなかったファイル ${count} 件`;

export const ModelSelectorFileOptions__files_for_model = ({ model }: { model: string }): string => `${model}のファイル候補`;

export const ModelSelectorHuggingFaceSearch__auto_search = (): string => "入力時に自動検索";

export const ModelSelectorHuggingFaceSearch__auto_search_help = (): string => "入力が止まると、入力内容を Hugging Face に送って検索します。";

export const ModelSelectorHuggingFaceSearch__check_parameter_range = (): string => "パラメータ数の範囲を確認してください。";

export const ModelSelectorHuggingFaceSearch__checking_configuration = (): string => "構成を確認中…";

export const ModelSelectorHuggingFaceSearch__could_not_save_search_settings = (): string => "検索設定を保存できませんでした。";

export const ModelSelectorHuggingFaceSearch__could_not_search_hugging_face = (): string => "Hugging Faceを検索できませんでした。もう一度お試しください。";

export const ModelSelectorHuggingFaceSearch__enter_a_valid_repository_url = (): string => "正しいHugging FaceリポジトリのURLを入力してください。";

export const ModelSelectorHuggingFaceSearch__model_name_or_repository_url = (): string => "モデル名またはHugging FaceのURL";

export const ModelSelectorHuggingFaceSearch__more = (): string => "さらに表示";

export const ModelSelectorHuggingFaceSearch__no_models_found = (): string => "モデルが見つかりませんでした。";

export const ModelSelectorHuggingFaceSearch__open = (): string => "開く";

export const ModelSelectorHuggingFaceSearch__open_repository = (): string => "Hugging Faceのリポジトリを開く";

export const ModelSelectorHuggingFaceSearch__repository_placeholder = (): string => "モデル名・リポジトリURL";

export const ModelSelectorHuggingFaceSearch__results = (): string => "検索結果";

export const ModelSelectorHuggingFaceSearch__results_for = ({ query }: { query: string }): string => `「${query}」の検索結果`;

export const ModelSelectorHuggingFaceSearch__search = (): string => "検索";

export const ModelSelectorHuggingFaceSearch__search_hugging_face = (): string => "Hugging Faceで検索";

export const ModelSelectorHuggingFaceSearch__search_options = (): string => "検索オプション";

export const ModelSelectorHuggingFaceSearch__search_sends_your_query_to_hugging_face = (): string => "検索するとhuggingface.coに検索語を送信します。";

export const ModelSelectorHuggingFaceSearch__searching = (): string => "検索中…";

export const ModelSelectorHuggingFaceSearch__show_trending = (): string => "Hugging Faceのトレンドを表示";

export const ModelSelectorHuggingFaceSearch__speech_recognition = (): string => "音声認識";

export const ModelSelectorHuggingFaceSearch__trending = (): string => "トレンド";

export const ModelSelectorRepositoryRow__configuration_for_model = ({ model }: { model: string }): string => `${model}の構成`;

export const ModelSelectorRepositorySource__source = (): string => "取得元";

export const ModelSelectorStoredModelFiles__browse_by_model_id = (): string => 'モデルIDの階層を開く';

export const ModelSelectorStoredModelFiles__checking_model_files = (): string => 'モデルファイルを確認中…';

export const ModelSelectorStoredModelFiles__could_not_find_model_files = (): string => 'モデルファイルが見つかりません。';

export const ModelSelectorStoredModelFiles__could_not_open_model_folder = (): string => 'モデルフォルダを開けませんでした。';

export const ModelSelectorStoredModelFiles__model_files = (): string => 'モデルファイル';

export const ModelSelectorStoredModelFiles__model_folders = (): string => 'モデルフォルダ（仮想）';

export const ModelSelectorStoredModelFiles__open_storage_folder = (): string => '保存フォルダを開く';

export const ModelSelectorStoredVariantsRow__copy_model_id = (): string => 'モデル ID をコピー';

export const ModelSelectorStoredVariantsRow__could_not_copy_model_id = (): string => 'モデル ID をコピーできませんでした';

export const ModelSelectorStoredVariantsRow__model_configuration = (): string => 'モデルの構成';

export const ModelSelectorStoredVariantsRow__model_id = (): string => 'モデル ID';

export const ModelSelectorStoredVariantsRow__model_id_copied = (): string => 'モデル ID をコピーしました';

export const ModelSelector__add_files = (): string => "ファイルを追加";

export const ModelSelector__add_model_files = (): string => "モデルファイルを追加";

export const ModelSelector__back_to_models = (): string => 'モデル一覧に戻る';

export const ModelSelector__clear_filter = (): string => '絞り込みをクリア';

export const ModelSelector__close = (): string => '閉じる';

export const ModelSelector__could_not_refresh_model_list = (): string => "モデル一覧を更新できませんでした。";

export const ModelSelector__download_before_first_use = (): string => "初回の実行時にHugging Faceからダウンロードするため、開始まで時間がかかります。";

export const ModelSelector__download_from_hugging_face = (): string => "Hugging Faceからダウンロード";

export const ModelSelector__downloads_automatically = (): string => '初回に取得';

export const ModelSelector__expand = (): string => "モデル選択を拡大";

export const ModelSelector__fetch_configuration = (): string => "Hugging Faceからモデル構成を取得";

export const ModelSelector__filter_models = (): string => 'モデルを絞り込む...';

export const ModelSelector__inherit = (): string => '継承';

export const ModelSelector__loading_models = (): string => 'モデルを取得中…';

export const ModelSelector__models = (): string => "モデル";

export const ModelSelector__models_on_this_device = (): string => "この端末";

export const ModelSelector__no_models_available = (): string => '利用できるモデルがありません';

export const ModelSelector__no_models_found = (): string => 'モデルが見つかりません';

export const ModelSelector__on_this_device = (): string => '手元のモデル';

export const ModelSelector__refresh_model_list = (): string => 'モデル一覧を更新';

export const ModelSelector__select_a_model = (): string => 'モデルを選択';

export const ModelSelector__show_configuration = (): string => "モデル構成を表示";

export const ModelSelector__shrink = (): string => "モデル選択を縮小";

export const ModelSupportInvestigationModal__add_models_placeholder = (): string => 'モデルIDを入力するか、複数モデルを1行ずつ貼り付けます。';

export const ModelSupportInvestigationModal__allow = (): string => '許可';

export const ModelSupportInvestigationModal__blocked = (): string => 'ブロック';

export const ModelSupportInvestigationModal__cache_revision_unknown = (): string => 'キャッシュpathには要求したrevisionが記録されますが、completion markerだけではfile bytesと解決済みcommit SHAの一致を独立に検証できません。';

export const ModelSupportInvestigationModal__candidate_eligible = (): string => "候補として利用可能";

export const ModelSupportInvestigationModal__candidate_ineligible = (): string => "必須ファイル不足";

export const ModelSupportInvestigationModal__candidate_plan_summary = ({ candidateId, status, requiredFileCount, missingRequiredFileCount, cacheCompleteCount }: { candidateId: string; status: string; requiredFileCount: number; missingRequiredFileCount: number; cacheCompleteCount: number }): string => `${candidateId} · ${status} · 必須${requiredFileCount}件 · 不足${missingRequiredFileCount}件 · OPFS完了marker ${cacheCompleteCount}件（revision不明）`;

export const ModelSupportInvestigationModal__candidate_registry_failed = (): string => "Registry失敗";

export const ModelSupportInvestigationModal__capability_probes = (): string => '機能プローブ';

export const ModelSupportInvestigationModal__checking_same_origin_runtime_assets = (): string => '同一オリジンのランタイムアセットを確認中';

export const ModelSupportInvestigationModal__close = (): string => '閉じる';

export const ModelSupportInvestigationModal__continuity_and_kv_cache = (): string => '継続 / KVキャッシュ';

export const ModelSupportInvestigationModal__copy_model_list = (): string => 'モデル一覧をコピー';

export const ModelSupportInvestigationModal__current_operation = (): string => '現在の処理';

export const ModelSupportInvestigationModal__custom = (): string => 'カスタム';

export const ModelSupportInvestigationModal__declaration_files_summary = ({ fileCount, revision }: { fileCount: number; revision: string }): string => `${revision}から宣言ファイル${fileCount}件`;

export const ModelSupportInvestigationModal__deny = (): string => '許可しない';

export const ModelSupportInvestigationModal__download_evidence_zip = (): string => "証拠ZIPをダウンロード";

export const ModelSupportInvestigationModal__download_focused = (): string => 'ダウンロード中心';

export const ModelSupportInvestigationModal__download_verification = (): string => 'ダウンロード検証';

export const ModelSupportInvestigationModal__environment_evidence_disclosure = (): string => '証拠には、fingerprinting情報になり得るブラウザ、CPU、分離状態、GPUアダプターの詳細が含まれます。';

export const ModelSupportInvestigationModal__evidence_coverage_is_not_execution_status = ({ notApplicableCount }: { notApplicableCount: number }): string => `証拠の検証範囲と調査の実行状況は別です。対象外の項目は${notApplicableCount}件です（実行待ちではありません）。`;

export const ModelSupportInvestigationModal__evidence_export = (): string => '証拠出力';

export const ModelSupportInvestigationModal__evidence_readiness = (): string => '証拠の実装判断可能性';

export const ModelSupportInvestigationModal__evidence_readiness_summary = ({ implementationReadyCount, partialCount, insufficientCount, notObservedCount }: { implementationReadyCount: number; partialCount: number; insufficientCount: number; notObservedCount: number }): string => `実装判断可能 ${implementationReadyCount}件、部分的 ${partialCount}件、不十分 ${insufficientCount}件、未観測 ${notObservedCount}件`;

export const ModelSupportInvestigationModal__execution_policy = (): string => '実行ポリシー';

export const ModelSupportInvestigationModal__existing_model_data = (): string => '既存モデルデータ';

export const ModelSupportInvestigationModal__external_network_access = (): string => '外部ネットワーク接続';

export const ModelSupportInvestigationModal__failed = (): string => '失敗';

export const ModelSupportInvestigationModal__findings = (): string => '確認事項';

export const ModelSupportInvestigationModal__full_investigation = (): string => 'フル調査';

export const ModelSupportInvestigationModal__full_model_download_is_disabled_during_investigation = (): string => '外部ネットワーク接続を許可していても、調査中はモデル本体を完全にはダウンロードしません。';

export const ModelSupportInvestigationModal__generation = (): string => '生成';

export const ModelSupportInvestigationModal__invalid_model_line = ({ lineNumber }: { lineNumber: number }): string => `${lineNumber}行目のモデルが無効です。`;

export const ModelSupportInvestigationModal__investigation_scope = (): string => '調査範囲';

export const ModelSupportInvestigationModal__lane_comparison = (): string => 'Reference／Production Lane比較';

export const ModelSupportInvestigationModal__lane_continuity_failed = ({ name, message }: { name: string, message: string }): string => `Production 2ターン目失敗: ${name}: ${message}`;

export const ModelSupportInvestigationModal__lane_continuity_summary = ({ cacheProvided, cacheDecisionStatus, cacheDecisionReason, mode, comparisonInputSource, exactPrefixMatch, firstMismatchIndex, secondInputTokenCount, mismatchExpectedText, mismatchActualText }: { cacheProvided: boolean, cacheDecisionStatus: string, cacheDecisionReason: string, mode: string, comparisonInputSource: string, exactPrefixMatch: boolean | undefined, firstMismatchIndex: number | undefined, secondInputTokenCount: number, mismatchExpectedText: string | undefined, mismatchActualText: string | undefined }): string => `2ターン目: ${cacheProvided ? "KV cacheあり" : "KV cacheなし"}; cache判断=${cacheDecisionStatus} (${cacheDecisionReason}); ${mode}; 比較元=${comparisonInputSource}; 入力=${secondInputTokenCount} tokens; 完全prefix=${exactPrefixMatch === undefined ? "推定しない" : exactPrefixMatch ? "一致" : `${firstMismatchIndex ?? "境界"}で不一致`}${mismatchExpectedText === undefined && mismatchActualText === undefined ? "" : `; 不一致context 期待=${mismatchExpectedText ?? "取得不可"}; 実際=${mismatchActualText ?? "取得不可"}`}`;

export const ModelSupportInvestigationModal__lane_failed = ({ message }: { message: string }): string => `Production Lane失敗: ${message}`;

export const ModelSupportInvestigationModal__lane_input_match = ({ tokenCount }: { tokenCount: number }): string => `ReferenceとProductionの入力tokenが完全一致（${tokenCount} tokens）`;

export const ModelSupportInvestigationModal__lane_input_mismatch = ({ mismatchIndex }: { mismatchIndex: number | undefined }): string => `ReferenceとProductionの入力tokenが${mismatchIndex === undefined ? "短い側のprefix終端" : `index ${mismatchIndex}`}で不一致`;

export const ModelSupportInvestigationModal__lane_route_summary = ({ autoClass, processor, strategy, modelType }: { autoClass: string; processor: string; strategy: string; modelType: string | undefined }): string => `${autoClass} · ${processor} · ${strategy} · ${modelType ?? "model type不明"}`;

export const ModelSupportInvestigationModal__loading_investigation = (): string => 'ロード調査';

export const ModelSupportInvestigationModal__missing_model_type = (): string => 'config.json にありません';

export const ModelSupportInvestigationModal__model_declarations = (): string => 'モデル宣言';

export const ModelSupportInvestigationModal__model_file_plan = (): string => "モデルファイル計画";

export const ModelSupportInvestigationModal__model_file_plan_summary = ({ eligibleCount, candidateCount, registryFailureCount }: { eligibleCount: number; candidateCount: number; registryFailureCount: number }): string => `${candidateCount}候補中${eligibleCount}候補で必須リポジトリファイルを確認 · Registry失敗${registryFailureCount}件`;

export const ModelSupportInvestigationModal__model_load = (): string => 'モデルロード';

export const ModelSupportInvestigationModal__model_support_investigation = (): string => 'モデル対応調査';

export const ModelSupportInvestigationModal__model_type = (): string => 'モデルタイプ';

export const ModelSupportInvestigationModal__models_are_investigated_sequentially = (): string => 'モデルは1件ずつ順番に調査します。';

export const ModelSupportInvestigationModal__multimodal_failed = ({ strategy, name, message }: { strategy: string, name: string, message: string }): string => `Production multimodal probe失敗 (${strategy}): ${name}: ${message}`;

export const ModelSupportInvestigationModal__multimodal_observed = ({ strategy, fixtureId, width, height, mimeType, inputTensorCount, generatedTokenCount }: { strategy: string, fixtureId: string, width: number, height: number, mimeType: string, inputTensorCount: number, generatedTokenCount: number }): string => `Production multimodal probe (${strategy}): 固定${fixtureId} ${width}x${height} ${mimeType}; 入力Tensor=${inputTensorCount}; 生成=${generatedTokenCount} token; 出力品質は評価していません`;

export const ModelSupportInvestigationModal__multimodal_unavailable = ({ strategy, reason }: { strategy: string, reason: string }): string => `Production multimodal probeは利用不可 (${strategy}): ${reason}`;

export const ModelSupportInvestigationModal__new_investigation = (): string => '新しい調査';

export const ModelSupportInvestigationModal__no_supported_auto_classes = (): string => '確認した公開Autoクラスに対応報告はありません';

export const ModelSupportInvestigationModal__not_run = (): string => '未実行';

export const ModelSupportInvestigationModal__offline = (): string => 'オフライン';

export const ModelSupportInvestigationModal__one_model_per_line = (): string => '1行に1モデルを入力します。owner/repo と Hugging Face URLを使用できます。';

export const ModelSupportInvestigationModal__opfs_inventory = (): string => 'OPFSインベントリ';

export const ModelSupportInvestigationModal__opfs_inventory_summary = ({ fileCount, totalBytes, incompleteFileCount, orphanCompletionMarkerCount, zeroByteFileCount }: { fileCount: number; totalBytes: number; incompleteFileCount: number; orphanCompletionMarkerCount: number; zeroByteFileCount: number }): string => `${fileCount}ファイル · ${totalBytes}バイト · 未完了${incompleteFileCount}件 · 孤立マーカー${orphanCompletionMarkerCount}件 · 0バイト${zeroByteFileCount}件`;

export const ModelSupportInvestigationModal__passed = (): string => '成功';

export const ModelSupportInvestigationModal__persistence_roundtrip_summary = ({ status, exactModelVisibleMatch, serializedByteLength, firstMismatchIndex, errorName, errorMessage }: { status: 'observed' | 'failed', exactModelVisibleMatch: boolean | undefined, serializedByteLength: number | undefined, firstMismatchIndex: number | undefined, errorName: string | undefined, errorMessage: string | undefined }): string => {
  switch (status) {
  case 'observed':
    return `永続化シリアライズ契約: 観測済み; モデル可視round trip=${exactModelVisibleMatch ? '完全一致' : `${firstMismatchIndex ?? '境界'}で不一致`}; JSON=${serializedByteLength ?? 0} bytes; 実storage I/O=未観測`;
  case 'failed':
    return `永続化シリアライズ契約: 失敗; ${errorName ?? 'Error'}: ${errorMessage ?? '取得不可'}; 実storage I/O=未観測`;
  default: {
    const _ex: never = status;
    return _ex;
  }
  }
};

export const ModelSupportInvestigationModal__presets = (): string => 'プリセット';

export const ModelSupportInvestigationModal__previous_investigation_cleanup_failed_reload_before_starting_another = (): string => (
  '前の調査を完全に終了できませんでした。別の調査を始める前にページを再読み込みしてください。'
);

export const ModelSupportInvestigationModal__ready_to_start = (): string => '対象と設定を確認してから調査を開始します。';

export const ModelSupportInvestigationModal__reasoning_differential_failed = ({ effort, name, message }: { effort: "none" | "high", name: string, message: string }): string => `Production reasoning effort差分が${effort}で失敗: ${name}: ${message}`;

export const ModelSupportInvestigationModal__reasoning_differential_observed = ({
  strategy,
  disabledTokenCount,
  enabledTokenCount,
  inputMatch,
  firstMismatchIndex,
}: {
  strategy: string,
  disabledTokenCount: number,
  enabledTokenCount: number,
  inputMatch: "matched" | "mismatched",
  firstMismatchIndex: number | undefined,
}): string => {
  const comparison = (() => {
    switch (inputMatch) {
    case "matched":
      return "入力token列は同一";
    case "mismatched":
      return `${firstMismatchIndex ?? "長さ境界"}で最初の不一致`;
    default: {
      const _ex: never = inputMatch;
      throw new Error(`Unhandled input match: ${_ex}`);
    }
    }
  })();
  return `Production reasoning effort差分 (${strategy}): none=${disabledTokenCount} input token; high=${enabledTokenCount}; ${comparison}; 出力品質は評価していません`;
};

export const ModelSupportInvestigationModal__reasoning_differential_unavailable = ({ reason }: { reason: string }): string => `Production reasoning effort差分は利用不可: ${reason}`;

export const ModelSupportInvestigationModal__replace_results_and_return_to_setup = (): string => '現在の結果を破棄して設定に戻りますか？モデルの一覧と設定は引き継がれます。結果を残す場合は、先に証拠ZIPをダウンロードしてください。';

export const ModelSupportInvestigationModal__repository = (): string => 'リポジトリ';

export const ModelSupportInvestigationModal__repository_and_download = (): string => 'リポジトリ / ダウンロード';

export const ModelSupportInvestigationModal__repository_information = (): string => 'リポジトリ情報';

export const ModelSupportInvestigationModal__repository_summary = ({ fileCount, pipelineTag }: { fileCount: number; pipelineTag: string | undefined }): string => `${fileCount}ファイル · ${pipelineTag ?? 'パイプライン不明'}`;

export const ModelSupportInvestigationModal__required_by_selected_scope = (): string => '選択した調査範囲で必須';

export const ModelSupportInvestigationModal__running = (): string => '実行中';

export const ModelSupportInvestigationModal__running_and_results = (): string => '実行 / 結果';

export const ModelSupportInvestigationModal__runtime_assets = (): string => 'ランタイムアセット';

export const ModelSupportInvestigationModal__runtime_bytes = (): string => 'バイト数';

export const ModelSupportInvestigationModal__runtime_control = (): string => '制御テスト';

export const ModelSupportInvestigationModal__runtime_control_inputs = (): string => '動作確認に渡したデータ';

export const ModelSupportInvestigationModal__runtime_control_webgpu = (): string => 'WebGPU制御テスト';

export const ModelSupportInvestigationModal__runtime_environment = (): string => '実行環境';

export const ModelSupportInvestigationModal__runtime_environment_summary = ({ webGpuAvailability, crossOriginIsolated, hardwareConcurrency, adapter, requestedThreads, effectiveThreads, proxy, pthreadLifecycle }: { webGpuAvailability: string; crossOriginIsolated: boolean; hardwareConcurrency: number; adapter: string | undefined; requestedThreads: number | undefined; effectiveThreads: number | undefined; proxy: boolean | undefined; pthreadLifecycle: string | undefined }): string => `WebGPU ${webGpuAvailability}・分離=${crossOriginIsolated}・CPU=${hardwareConcurrency}・adapter=${adapter ?? "アダプター情報なし"}・Wasm threads=${requestedThreads ?? "不明"}→${effectiveThreads ?? "不明"}・proxy=${proxy ?? "不明"}・pthread lifecycle=${pthreadLifecycle ?? "未観測"}`;

export const ModelSupportInvestigationModal__runtime_mjs = (): string => 'MJS';

export const ModelSupportInvestigationModal__runtime_no_output = (): string => '出力なし';

export const ModelSupportInvestigationModal__runtime_variant = (): string => 'バリアント';

export const ModelSupportInvestigationModal__runtime_wasm = (): string => 'Wasm';

export const ModelSupportInvestigationModal__selected_scope_execution_summary = ({ state }: { state: 'running' | 'completed' | 'interrupted' | 'unknown' }): string => {
  switch (state) {
  case 'running': return "選択した範囲を調査中です。収集済みの証拠を出力できます。";
  case 'completed': return "選択した範囲の調査が終了しました。結果と証拠の検証範囲を確認してください。";
  case 'interrupted': return "調査は完了前に停止しました。収集済みの証拠を確認できます。";
  case 'unknown': return "調査の実行完了は記録されていません。";
  default: {
    const exhaustive: never = state;
    throw new Error(`Unhandled execution state: ${exhaustive}`);
  }
  }
};

export const ModelSupportInvestigationModal__setup = (): string => '設定';

export const ModelSupportInvestigationModal__skipped = (): string => 'スキップ';

export const ModelSupportInvestigationModal__start_investigation = (): string => '調査を開始';

export const ModelSupportInvestigationModal__stop_investigation = (): string => '調査を停止';

export const ModelSupportInvestigationModal__stop_this_model_and_continue = (): string => 'このモデルを停止して次へ';

export const ModelSupportInvestigationModal__support_boundary = (): string => '観測されたサポート境界';

export const ModelSupportInvestigationModal__support_boundary_summary = ({ count, boundaries }: { count: number; boundaries: string }): string => `${count}件・${boundaries}`;

export const ModelSupportInvestigationModal__supported_auto_classes = (): string => '対応Autoクラス';

export const ModelSupportInvestigationModal__targets = (): string => '対象モデル';

export const ModelSupportInvestigationModal__template_behavior = (): string => 'テンプレート挙動';

export const ModelSupportInvestigationModal__template_behavior_summary = ({ tokenizerClass, passedCount, failedCount }: { tokenizerClass: string; passedCount: number; failedCount: number }): string => `${tokenizerClass}: ${passedCount}件成功、${failedCount}件は非対応または失敗`;

export const ModelSupportInvestigationModal__tool_protocol_probe_summary = ({ mode, forcedTokenCount, generatedTokenCount, firstMismatchIndex, reason, parserMode, parserStrategy, parserToolCallCount, parserReason, roundTripMode, roundTripTokenCount, roundTripReason }: { mode: 'observed-exact' | 'observed-incomplete' | 'unavailable' | 'failed'; forcedTokenCount: number | undefined; generatedTokenCount: number | undefined; firstMismatchIndex: number | undefined; reason: string | undefined; parserMode: 'recognized' | 'unrecognized' | 'unavailable' | 'failed' | 'not-run'; parserStrategy: string | undefined; parserToolCallCount: number | undefined; parserReason: string | undefined; roundTripMode: 'observed' | 'unavailable' | 'failed' | 'not-run'; roundTripTokenCount: number | undefined; roundTripReason: string | undefined }): string => {
  const parserSummary = (() => {
    switch (parserMode) {
    case 'recognized':
      return ` Production ${parserStrategy ?? 'unknown'} parserが${parserToolCallCount ?? 0}件のtool callを認識しました。`;
    case 'unrecognized':
      return ` Production ${parserStrategy ?? 'unknown'} parserを実行しましたが、tool callを認識しませんでした。`;
    case 'unavailable':
      return ` Production ${parserStrategy ?? 'unknown'} parser観測を実行できません：${parserReason ?? '原因不明'}。`;
    case 'failed':
      return ` Production ${parserStrategy ?? 'unknown'} parser観測に失敗しました：${parserReason ?? '原因不明'}。`;
    case 'not-run':
      return '';
    default: {
      const _ex: never = parserMode;
      return _ex;
    }
    }
  })();
  const roundTripSummary = (() => {
    switch (roundTripMode) {
    case 'observed':
      return ` Parser出力と固定tool resultを${roundTripTokenCount ?? 0} continuation tokenへ再renderしました。実モデルの継続生成は未実行です。`;
    case 'unavailable':
      return ` Parser→template roundtripを実行できません：${roundTripReason ?? '原因不明'}。`;
    case 'failed':
      return ` Parser→template roundtripに失敗しました：${roundTripReason ?? '原因不明'}。`;
    case 'not-run':
      return '';
    default: {
      const _ex: never = roundTripMode;
      return _ex;
    }
    }
  })();
  switch (mode) {
  case 'observed-exact':
    return `強制ツールprotocol probe：template由来の${generatedTokenCount ?? 0} tokenをすべて生成しました。${parserSummary}${roundTripSummary}`;
  case 'observed-incomplete':
    return `強制ツールprotocol probe：${forcedTokenCount ?? 0} token中${generatedTokenCount ?? 0} tokenを生成し、${firstMismatchIndex ?? '長さ境界'}で最初の不一致または早期終了を観測しました。${parserSummary}${roundTripSummary}`;
  case 'unavailable':
    return `強制ツールprotocol probeを実行できません：${reason ?? '安全なtemplate由来sequenceがありません'}`;
  case 'failed':
    return `強制ツールprotocol probeに失敗しました：${reason ?? '原因不明'}`;
  default: {
    const _ex: never = mode;
    return _ex;
  }
  }
};

export const ModelSupportInvestigationModal__tool_result_production_continuation_failed = ({ strategy, name, message }: { strategy: string, name: string, message: string }): string => `tool result後のProduction継続が${strategy}で失敗: ${name}: ${message}`;

export const ModelSupportInvestigationModal__tool_result_production_continuation_passed = ({
  strategy,
  generatedTokenCount,
  comparisonInputSource,
  inputMatch,
  firstMismatchIndex,
  cacheDecisionStatus,
  cacheDecisionReason,
  cacheProvided,
}: {
  strategy: string,
  generatedTokenCount: number,
  comparisonInputSource: string,
  inputMatch: "matched" | "mismatched",
  firstMismatchIndex: number | undefined,
  cacheDecisionStatus: string,
  cacheDecisionReason: string,
  cacheProvided: boolean,
}): string => {
  const inputSummary = (() => {
    switch (inputMatch) {
    case "matched":
      return "templateと完全一致";
    case "mismatched":
      return `最初の不一致 ${firstMismatchIndex ?? "boundary"}`;
    default: {
      const _ex: never = inputMatch;
      throw new Error(`Unhandled input match: ${_ex}`);
    }
    }
  })();
  return `tool-result Production continuation: ${strategy}; 生成=${generatedTokenCount} tokens; 入力=${inputSummary}; 比較元=${comparisonInputSource}; cache=${cacheDecisionStatus} (${cacheDecisionReason}); past_key_values=${cacheProvided ? "あり" : "なし"}; tool-loop終了と実際のcross-turn tool KV再利用は未観測`;
};

export const ModelSupportInvestigationModal__tool_template_provenance_summary = ({ mode, suffixTokenCount, firstMismatchIndex, reason }: { mode: 'prefix' | 'difference' | 'unavailable'; suffixTokenCount: number | undefined; firstMismatchIndex: number | undefined; reason: string | undefined }): string => {
  switch (mode) {
  case 'prefix':
    return `ツールテンプレート由来：resolved tokenizerの出力からassistant tool call suffix ${suffixTokenCount ?? 0} tokenを分離しました。`;
  case 'difference':
    return `ツールテンプレート由来：rendered token列は${firstMismatchIndex ?? '長さ境界'}で最初に異なり、suffixは推定していません。`;
  case 'unavailable':
    return `ツールテンプレート由来を取得できません：${reason ?? '必要なtemplate caseが観測されませんでした'}`;
  default: {
    const _ex: never = mode;
    return _ex;
  }
  }
};

export const ModelSupportInvestigationSession__collection_completion_does_not_certify_feature_correctness = (): string => "調査工程の完了は、各機能が正しく動くことを保証しません。失敗・実行できなかった項目を先に表示します。実行成功と観測のみを区別し、未選択の範囲は未完了の作業に含めません。";

export const ModelSupportInvestigationSession__comparison_mismatch_does_not_establish_feature_failure = (): string => "比較の不一致を観測しました。これだけでは機能の失敗とは判断できません。比較に使った入力と生成結果を確認してください。";

export const ModelSupportInvestigationSession__export_existing_download_timing_without_running_an_investigation = (): string => "このページで通常のダウンロード時に保持した計測記録を書き出します。調査、モデルの読み込み、ダウンロードは開始しません。";

export const ModelSupportInvestigationSession__export_retained_download_timing = (): string => "ダウンロードの計測記録を書き出す";

export const ModelSupportInvestigationSession__failed_and_not_run_checks = ({ failed, notRun }: { failed: number; notRun: number }): string => `失敗 ${failed} 件 · 実行できず・未実行 ${notRun} 件`;

export const ModelSupportInvestigationSession__failed_to_export_retained_download_timing = ({ error }: { error: string }): string => "ダウンロードの計測記録を書き出せませんでした: " + error;

export const ModelSupportInvestigationSession__feature_check_result = ({ kind, outcome, context }: { kind: 'first-turn' | 'continuity' | 'tool-result' | 'reasoning' | 'multimodal' | 'template' | 'reference-load' | 'input-strategy' | 'natural-generation' | 'tool-probe' | 'tool-parser' | 'tool-template' | 'stage'; outcome: 'passed' | 'failed' | 'observed' | 'blocked' | 'not-run' | 'not-selected' | 'not-recorded' | 'unavailable'; context: string }): string => {
  const features = {
    "first-turn": "初回の生成",
    "continuity": "会話の継続",
    "tool-result": "ツール結果からの会話継続",
    "reasoning": "推論",
    "multimodal": "画像入力",
    "template": "チャットテンプレート",
    "reference-load": "Reference の読み込み",
    "input-strategy": "入力方式",
    "natural-generation": "自然な生成",
    "tool-probe": "強制したツール形式",
    "tool-parser": "ツールの解析",
    "tool-template": "ツール結果のテンプレート",
    "stage": "調査工程",
  };
  const outcomes = {
    "passed": "実行成功",
    "failed": "失敗",
    "observed": "観測のみ",
    "blocked": "実行できず",
    "not-run": "未実行",
    "not-selected": "未選択",
    "not-recorded": "未記録",
    "unavailable": "利用不可",
  };
  return `${features[kind]} · ${outcomes[outcome]} (${context})`;
};

export const ModelSupportInvestigationSession__fresh_metadata_preparation_status = ({ status }: { status: 'running' | 'prepared' | 'failed' | 'timeout' | 'interrupted' | 'not-run' | 'not-recorded' }): string => {
  switch (status) {
  case 'running': return "新規取得によるメタデータ準備: 実行中";
  case 'prepared': return "新規取得によるメタデータ準備: 成功";
  case 'failed': return "新規取得によるメタデータ準備: 失敗";
  case 'timeout': return "新規取得によるメタデータ準備: 時間切れ";
  case 'interrupted': return "新規取得によるメタデータ準備: 中断";
  case 'not-run': return "新規取得によるメタデータ準備: 未実行";
  case 'not-recorded': return "新規取得によるメタデータ準備: 記録なし";
  default: {
    const exhaustive: never = status;
    throw new Error(`Unhandled fresh metadata status: ${exhaustive}`);
  }
  }
};

export const ModelSupportInvestigationSession__maximum_phase_deadlines = ({ runSeconds, collectionSeconds, sealingSeconds, cleanupSeconds }: { runSeconds: number; collectionSeconds: number; sealingSeconds: number; cleanupSeconds: number }): string => (
  `最大待機時間：生成要求 ${runSeconds} 秒、記録の収集 ${collectionSeconds} 秒、資料作成 ${sealingSeconds} 秒、終了処理 ${cleanupSeconds} 秒。通常の所要時間ではなく、安全のための上限です。`
);

export const ModelSupportInvestigationSession__metadata_preparation_does_not_verify_full_download_or_load = (): string => "Download経路のメタデータ準備を確認します。モデル全体のダウンロードやロードの成功を示すものではありません。既存キャッシュの検証結果とは別です。";

export const ModelSupportInvestigationSession__native_recording_is_not_correctness = ({ recording }: { recording: 'not-recorded' | 'partial' | 'recorded' }): string => {
  const labels = { "not-recorded": "保持された記録なし", "partial": "不足のある記録", "recorded": "収集範囲内で追加の不足は検出されていません" };
  return `内部処理の記録：${labels[recording]}。記録の取得や生成要求の終了は、回答の正しさや完全な再現を保証しません。`;
};

export const ModelSupportInvestigationSession__no_download_timing_is_retained_in_this_session = (): string => "このページにはダウンロードの計測記録がありません。ページを再読み込みすると記録は失われます。";

export const ModelSupportInvestigationSession__provider_collection_progress = ({ phase, settled, total, active }: { phase: 'not-started' | 'loading' | 'running' | 'collecting' | 'sealing' | 'cleanup' | 'seal-release' | 'finished'; settled: number; total: number; active: string | undefined }): string => {
  const labels = { "not-started": "準備中", "loading": "ローカルモデルを読み込み中", "running": "固定の生成要求を実行中", "collecting": "内部処理の記録を収集中", "sealing": "調査資料を作成中", "cleanup": "ワーカーの終了処理を待機中", "seal-release": "記録の保持が解放されるまで待機中", "finished": "収集終了" };
  return `${labels[phase]} · ${total} 件中 ${settled} 件の要求が終了${active === undefined ? "" : ` · ${active}`}`;
};

export const ModelSupportInvestigationSession__recording_retention_budget = ({ retainedMiB, retainedCharacters, reservedMiB, reservedCharacters }: { retainedMiB: number; retainedCharacters: number; reservedMiB: number; reservedCharacters: number }): string => (
  `記録の容量 — 保持済み：バイナリ ${retainedMiB} MiB、JSON ${retainedCharacters} 文字。予約済み：バイナリ ${reservedMiB} MiB、JSON ${reservedCharacters} 文字。記録量の制限であり、メモリ使用量の保証ではありません。`
);

export const ModelSupportInvestigationSession__some_download_timing_was_not_retained = (): string => "記録の上限や計測情報の欠損により、一部の計測は保持されていません。書き出す記録にも欠損が示されます。";

export const MountBadgeList__browse_path = ({ path }: { path: string }): string => `${path} を参照`;

export const MountBadgeList__read_and_write_click_to_restrict = (): string => '読み書き可能 — クリックして制限';

export const MountBadgeList__read_only_click_to_allow_write = (): string => '読み取り専用 — クリックして書き込みを許可';

export const MountBadgeList__remove = (): string => '削除';

export const NaidanRpcTab__automatic_connection_help = (): string => "この設定はNaidanの起動時だけに適用されます。現在の接続や再接続には影響しません。このページで接続を停止するには「切断」を選んでください。";

export const NaidanRpcTab__checking_connection = (): string => "接続の応答を確認中";

export const NaidanRpcTab__connect_automatically_on_startup = (): string => "起動時に自動接続";

export const NaidanRpcTab__connection_check_paused = (): string => "画面が非表示の間は接続の確認を休止します";

export const NaidanRpcTab__method_details = (): string => "詳細";

export const NaidanRpcTab__partially_enabled = (): string => "一部のみ";

export const NaidanRpcTab__save_name = (): string => "名前を保存";

export const NaidanRpcTab__save_with_persistent_storage_first = (): string => "自動接続を使うには、永続ストレージで接続先を保存してください。";

export const NotFoundPage__could_not_open_page = (): string => "このページを開けませんでした。";

export const NotFoundPage__retry = (): string => "再試行";
