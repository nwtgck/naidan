export const naidanRpc__responder = (): string => "接続を待ち受ける側";

export const naidanRpc__rpc_connections_stopped = (): string => "RPC接続を停止しました。";

export const naidanRpc__save_connection = (): string => "接続せずに設定を保存";

export const naidanRpc__saved = (): string => "信頼と接続設定を保存済み";

export const naidanRpc__saving = (): string => "保存中…";

export const naidanRpc__server = (): string => "Piping Serverのオリジン";

export const naidanRpc__start = (): string => "接続手続きを開始";

export const naidanRpc__stop_not_confirmed_check_managing_tab = (): string => "停止を確認できません。接続を管理しているタブを確認してください。";

export const naidanRpc__stopping = (): string => "停止処理中・実行中の処理の終了を待っています";

export const naidanRpc__summary = (): string => "別のNaidanと接続し、相手に提供する機能を選びます。通信内容はNaidan間で暗号化されます。";

export const naidanRpc__temporary = (): string => "今回だけの接続";

export const naidanRpc__title = (): string => "Naidan RPC";

export const naidanRpc__transport = (): string => "通信方式";

export const naidanRpc__use_help = (): string => "チャット設定や画像生成の計算先から、この接続を選べます。相手が提供する機能は相手側の設定で決まります。";

export const naidanRpc__waiting_for_capacity = (): string => "同じサーバーへの接続枠が空くのを待っています";

export const stableDiffusionCppBrowser__add_models = (): string => "モデルを追加";

export const stableDiffusionCppBrowser__advanced_parameters = (): string => "詳細な生成設定";

export const stableDiffusionCppBrowser__advanced_parameters_help = (): string => "autoは読み込んだモデルの既定値を使います。シード-1はランダムです。Qwen Image 2.1のprefixキャッシュは大きなメモリを使うため、モデル引数のqwen_image_2_1_prefix_cache=falseで無効にできます。";

export const stableDiffusionCppBrowser__apply_recommended_settings = (): string => "推奨設定を適用";

export const stableDiffusionCppBrowser__artifact_not_installed = (): string => "このNaidanビルドには画像用ランタイムの成果物が導入されていません。導入方法はこの機能のREADMEを参照してください。";

export const stableDiffusionCppBrowser__bf16_retention_requires_an_updated_image_engine = (): string => "重みをBF16で保持するには、画像生成エンジンの更新が必要です。";

export const stableDiffusionCppBrowser__bf16_weight_conversion = (): string => "BF16重みの変換先";

export const stableDiffusionCppBrowser__bf16_weight_conversion_help = (): string => "F32はBF16の値を保持し、対象の重みのメモリ使用量が2倍になります。F16はメモリを増やさず、精度や表現できる範囲が小さくなることがあります。既存の量子化は変更しません。";

export const stableDiffusionCppBrowser__bf16_weight_storage = (): string => "BF16重みの保持形式";

export const stableDiffusionCppBrowser__bf16_weight_storage_help = (): string => "F32はBF16の値を保ち、重みのメモリ使用量は2倍になります。F16はメモリを抑えられますが、精度や表現できる数値の範囲が小さくなる場合があります。BF16は対応する行列と埋め込みの重みをそのまま保持し、正規化の重みやバイアスなどにはF32を使う場合があります。既存の量子化は変更しません。";

export const stableDiffusionCppBrowser__cancel = (): string => "中止";

export const stableDiffusionCppBrowser__cancel_wait_help = (): string => "モデルを保持するため、実行中のネイティブ処理が安全に戻るのを待ちます。強制終了ではモデルを解放します。";

export const stableDiffusionCppBrowser__cancelled = (): string => "生成を中止しました。";

export const stableDiffusionCppBrowser__catalog_download = (): string => "ファイルをダウンロード";

export const stableDiffusionCppBrowser__catalog_drop_help = (): string => "上記のリポジトリごとの3フォルダを作り、内部のパスを維持して保存してください。その3フォルダを、まとめて、または1つずつローカルライブラリへドロップします。共通の親フォルダではなく、各リポジトリのフォルダをドロップしてください。画像生成本体を選ぶと、取り込み済みの別リポジトリからも構成部品を探します。";

export const stableDiffusionCppBrowser__catalog_file_notice = (): string => "選択したファイルだけを取得します。利用条件は各配布元を確認してください。表示サイズは保存容量の目安です。";

export const stableDiffusionCppBrowser__catalog_help = (): string => "モデルごとに拡散モデル・画像デコーダー・テキストエンコーダーを選べます。「ダウンロードして選択」で、選択したファイルだけをローカルストレージに取得します。表示・展開・選択肢の変更では通信しません。「保存済みファイルから選択」は通信せずに選択します。";

export const stableDiffusionCppBrowser__catalog_layout = (): string => "ローカルフォルダの配置";

export const stableDiffusionCppBrowser__catalog_qwen_image = (): string => "テキストからの生成には、画像生成本体、Qwen Image 2.1専用VAE、Qwen3-VL-8Bテキストエンコーダーの3ファイルが必要です。旧Qwen ImageのVAEは使えません。テキストからの生成にmmprojは不要です。この画面は画像編集には対応していません。";

export const stableDiffusionCppBrowser__catalog_source = (): string => "ファイルと利用条件";

export const stableDiffusionCppBrowser__catalog_title = (): string => "モデルカタログ";

export const stableDiffusionCppBrowser__catalog_validation = (): string => "上流の対応構成を基にした候補で、ブラウザでの生成を動作保証するものではありません。実際の動作とメモリ使用量は環境によって異なります。記載のサイズはダウンロード容量の概算で、必要なGPUメモリ量ではありません。";

export const stableDiffusionCppBrowser__catalog_z_image = (): string => "画像生成本体、Z-Image／FLUX.1互換VAE、Qwen3-4Bテキストエンコーダーの3ファイルが必要です。まずは8ステップ・ガイダンス1で試してください。下記のVAEはZ-Imageの配布物です。";

export const stableDiffusionCppBrowser__check_inputs = (): string => "選択したファイルと各項目の入力範囲を確認してください。";

export const stableDiffusionCppBrowser__checkpoint = (): string => "一体型チェックポイント";

export const stableDiffusionCppBrowser__choose_repository_folder = (): string => "フォルダを選択";

export const stableDiffusionCppBrowser__clear_previews = (): string => "途中画像を消去";

export const stableDiffusionCppBrowser__clear_results = (): string => "生成画像を消去";

export const stableDiffusionCppBrowser__clip_g_file = (): string => "CLIP-Gテキストエンコーダー";

export const stableDiffusionCppBrowser__clip_l_file = (): string => "CLIP-Lテキストエンコーダー";

export const stableDiffusionCppBrowser__companion_files_help = (): string => "手動指定では構成の自動選択を使いません。バックエンドが対応するGGUF・safetensorsを指定してください。配布済みのshardやindexファイルは、上のフォルダ取り込みから一式を指定します。";

export const stableDiffusionCppBrowser__component_evidence_help = (): string => "自動選択はファイル名だけでなくテンソル構造に基づきます。同じ構造の派生モデルでも結果は変わり得ます。このテキストから画像を生成する画面では、画像編集用のprojectorは使用しません。";

export const stableDiffusionCppBrowser__component_required = (): string => "必須";

export const stableDiffusionCppBrowser__components_detected = (): string => "モデルの構成";

export const stableDiffusionCppBrowser__conditioning_cache = (): string => "条件付けキャッシュの件数";

export const stableDiffusionCppBrowser__copy_logs = (): string => "ログをコピー";

export const stableDiffusionCppBrowser__debug_help = (): string => "生成ボタン横で開始前に有効にすると、生成・ステップごとの経過時間、転送量、既存のGPU待機を記録します。待機時間はGPU演算時間ではありません。重なる待機は単純合計せず、重複を除いた時間も確認してください。ログは容量制限付きで端末内に保持します。プロンプトやトークンの出力は抑制しますが、共有前にファイル名などの技術情報を確認してください。";

export const stableDiffusionCppBrowser__debug_mode = (): string => "デバッグモード（詳細ログ）";

export const stableDiffusionCppBrowser__decoding_image = (): string => '画像を復元中…';

export const stableDiffusionCppBrowser__diagnostics = (): string => "診断情報";

export const stableDiffusionCppBrowser__diffusion_file = (): string => "拡散モデルファイル";

export const stableDiffusionCppBrowser__distilled_guidance = (): string => "蒸留ガイダンス";

export const stableDiffusionCppBrowser__download_and_select = (): string => "ダウンロードして選択";

export const stableDiffusionCppBrowser__download_cancelled = (): string => "ダウンロードを中止しました。完了したファイルは保持され、再試行時は未完了のファイルを最初から取得します。";

export const stableDiffusionCppBrowser__download_complete = (): string => "ダウンロード済み";

export const stableDiffusionCppBrowser__download_failed = (): string => "ダウンロードに失敗しました。下のライブラリのエラーを確認してください。既存のファイルは上書きしていません。";

export const stableDiffusionCppBrowser__download_png = (): string => "PNGを保存";

export const stableDiffusionCppBrowser__downloaded_but_incomplete = (): string => "ファイルは保存済みですが、必須の構成を確認できません。検査結果を確認してください。";

export const stableDiffusionCppBrowser__downloading_selected = (): string => "ダウンロード中…";

export const stableDiffusionCppBrowser__encoding = (): string => "画像を変換しています…";

export const stableDiffusionCppBrowser__experimental_local_workspace = (): string => "ブラウザ内で画像を生成します。";

export const stableDiffusionCppBrowser__file_count = ({ count }: { count: number }): string => `${count}ファイル`;

export const stableDiffusionCppBrowser__files_available = ({ available, total }: { available: number, total: number }): string => `${available}/${total} 取得済み`;

export const stableDiffusionCppBrowser__filter_components = (): string => "ファイル名・リポジトリで絞り込む";

export const stableDiffusionCppBrowser__flash_attention = (): string => "Flash Attention（実験的）";

export const stableDiffusionCppBrowser__force_stop = (): string => "強制終了してモデルを解放";

export const stableDiffusionCppBrowser__gallery_budget = (): string => "設定枚数またはメモリ予算（生成画像256 MiB・途中画像64 MiB）を超えると古い画像から解放します。残したい画像は保存してください。";

export const stableDiffusionCppBrowser__generate = (): string => "生成";

export const stableDiffusionCppBrowser__generated_images = (): string => "生成された画像";

export const stableDiffusionCppBrowser__generation_time = (): string => "時間";

export const stableDiffusionCppBrowser__gpu_budget = (): string => "GPU作業メモリの目安（MiB）";

export const stableDiffusionCppBrowser__gpu_budget_help = (): string => "空欄のままなら管理用の予算を設定せず、デバイスの割り当て制限に従います。任意で指定する予算は、保持する重みと作業バッファが対象で、モデルファイルのサイズ制限ではありません。小さすぎると生成できなかったり転送が増えたりします。大きな値を指定しても空きメモリがあるとは限りません。Wasm32で指定する場合は4096 MiB未満にしてください。";

export const stableDiffusionCppBrowser__guidance = (): string => "ガイダンスの強さ";

export const stableDiffusionCppBrowser__height = (): string => "高さ";

export const stableDiffusionCppBrowser__history_is_temporary = (): string => "画像はこのページ内で一時的に保持します。ページを離れる前に、残したい画像を保存してください。";

export const stableDiffusionCppBrowser__hosted_build_required = (): string => "この実験機能は現在、配信版のみで利用できます。standalone版の他の機能には影響しません。";

export const stableDiffusionCppBrowser__image_generation_lab = (): string => '画像生成';

export const stableDiffusionCppBrowser__import_models = (): string => "ローカルモデルを追加";

export const stableDiffusionCppBrowser__import_repository_help = (): string => "モデルのフォルダをドロップするか、選択して追加します。";

export const stableDiffusionCppBrowser__importing_repository = (): string => "ローカルストレージにコピー中…";

export const stableDiffusionCppBrowser__incompatible_candidate = (): string => "選択不可";

export const stableDiffusionCppBrowser__incomplete_components = (): string => "必須のモデルを選択してください。";

export const stableDiffusionCppBrowser__inspection_issues = (): string => "確認が必要なファイル";

export const stableDiffusionCppBrowser__jspi_unavailable = (): string => "このブラウザはJSPI（JavaScript Promise Integration）に対応していません。Asyncifyのプロファイルを選択してください。";

export const stableDiffusionCppBrowser__keep_model_loaded = (): string => "生成後もモデルを保持";

export const stableDiffusionCppBrowser__keep_previews = (): string => "途中画像を履歴に残す";

export const stableDiffusionCppBrowser__listing_repositories = (): string => "保存済みモデルファイルを列挙中…";

export const stableDiffusionCppBrowser__lm_file = (): string => "テキストエンコーダー（言語モデル）";

export const stableDiffusionCppBrowser__loading_model = (): string => "モデルを読み込んでいます…";

export const stableDiffusionCppBrowser__loading_runtime = (): string => "実行環境を読み込んでいます…";

export const stableDiffusionCppBrowser__local_files_only = (): string => "モデルの取得は明示的な操作でのみ行います。生成時は保存済みファイルを読み取り、不足した構成部品を自動取得しません。";

export const stableDiffusionCppBrowser__local_library = (): string => "ローカルモデル";

export const stableDiffusionCppBrowser__logs_copied = (): string => "ログをコピーしました。";

export const stableDiffusionCppBrowser__logs_copy_failed = (): string => "クリップボードにコピーできませんでした。「ログを保存」を使用してください。";

export const stableDiffusionCppBrowser__main_image_model = (): string => "画像モデル本体";

export const stableDiffusionCppBrowser__manual_model_files = (): string => "手動でファイルを指定（詳細設定）";

export const stableDiffusionCppBrowser__memory64_unavailable = (): string => "このブラウザでは64ビットWebAssemblyを利用できません。Wasm32のプロファイルを選択してください。";

export const stableDiffusionCppBrowser__memory_and_cancellation = (): string => "通常の中止後もロード済みモデルを保持できます。強制終了・実行失敗・ページ離脱ではランタイムを解放します。保存済みモデルファイルは削除しません。";

export const stableDiffusionCppBrowser__model_and_runtime = (): string => "モデルと実行環境";

export const stableDiffusionCppBrowser__model_arguments = (): string => "モデル固有の引数";

export const stableDiffusionCppBrowser__model_file = (): string => "チェックポイントファイル";

export const stableDiffusionCppBrowser__model_layout = (): string => "モデルの構成";

export const stableDiffusionCppBrowser__model_resident = (): string => "モデル常駐中";

export const stableDiffusionCppBrowser__negative_prompt = (): string => "ネガティブプロンプト";

export const stableDiffusionCppBrowser__no_images_yet = (): string => "生成された画像はまだありません。";

export const stableDiffusionCppBrowser__preset_policy = (): string => "テンソル構造と派生種のメタデータ、または検証済みの取得記録で判定します。ファイル名では判断しません。プレビューの開始時期・解像度・メモリ設定はNaidanの初期値で、配布元の保証ではありません。プロンプト・シード・途中表示のON/OFF・実行プロファイル・メモリ予算は変更しません。";

export const stableDiffusionCppBrowser__preset_sources = (): string => "出典とアプリ側の初期値";

export const stableDiffusionCppBrowser__preset_unknown = (): string => "このモデルまたは派生種の推奨値を確定できません。手動で設定してください。ファイル名だけでは学習済みの派生種を判定しません。";

export const stableDiffusionCppBrowser__preview_after_step = (): string => "このステップ以降";

export const stableDiffusionCppBrowser__preview_empty = (): string => "対象のステップで途中画像が表示されます。";

export const stableDiffusionCppBrowser__preview_enabled = (): string => "途中画像を表示";

export const stableDiffusionCppBrowser__preview_help = (): string => "表示のON/OFF・間隔・最大辺は生成中も変更できます。小さな軽量投影は画面上で拡大しますが、細部や保存画像の画素数は増えません。詳細プレビューの復元計算は、表示を小さくしても減りません。";

export const stableDiffusionCppBrowser__preview_interval = (): string => "表示間隔（1＝毎ステップ）";

export const stableDiffusionCppBrowser__preview_limit = (): string => "途中画像の保持枚数";

export const stableDiffusionCppBrowser__preview_max_edge = (): string => "プレビューの最大辺";

export const stableDiffusionCppBrowser__preview_mode = (): string => "プレビュー方式";

export const stableDiffusionCppBrowser__preview_mode_locked = (): string => "このランタイムはサンプリング開始時にプレビューの復元方式を固定します。方式は次の生成前に変更してください。他のプレビュー設定は生成中にも変更できます。";

export const stableDiffusionCppBrowser__preview_original = (): string => "元のプレビューサイズ";

export const stableDiffusionCppBrowser__preview_projection = (): string => "軽量（簡易表示）";

export const stableDiffusionCppBrowser__preview_start_step = (): string => "プレビュー開始ステップ";

export const stableDiffusionCppBrowser__preview_title = (): string => "生成途中の画像";

export const stableDiffusionCppBrowser__preview_vae = (): string => "詳細（画像デコーダー）";

export const stableDiffusionCppBrowser__profile = (): string => "実行プロファイル";

export const stableDiffusionCppBrowser__prompt = (): string => "プロンプト";

export const stableDiffusionCppBrowser__qwen_preset_policy = (): string => "Qwenのガイダンス6とEulerは上流の使用例に基づきます。20ステップとプレビュー開始位置はNaidanの初期値で、公開された最適値ではありません。";

export const stableDiffusionCppBrowser__qwen_vae_bounded = (): string => "Qwenの復元タイルを16×16以下にする";

export const stableDiffusionCppBrowser__qwen_vae_help = (): string => "タイル分割が有効なQwen Image 2.1に適用します。出力解像度を変えず、大きな1枚のタイルで復元する経路を避けます。互換性のための対策であり、単色画像が必ず直るという保証ではありません。";

export const stableDiffusionCppBrowser__recommended_preview_summary = (): string => "プレビュー推奨値:";

export const stableDiffusionCppBrowser__recommended_settings = (): string => "推奨設定";

export const stableDiffusionCppBrowser__refresh_repositories = (): string => "ローカルモデルを更新";

export const stableDiffusionCppBrowser__release_model = (): string => "モデルを解放";

export const stableDiffusionCppBrowser__remove = (): string => "削除";

export const stableDiffusionCppBrowser__result_limit = (): string => "生成画像の保持枚数";

export const stableDiffusionCppBrowser__runtime_settings = (): string => "実行環境と詳細設定";

export const stableDiffusionCppBrowser__sampler = (): string => "サンプラー";

export const stableDiffusionCppBrowser__sampling = (): string => "画像を生成しています…";

export const stableDiffusionCppBrowser__save_logs = (): string => "ログを保存";

export const stableDiffusionCppBrowser__scanning_repositories = (): string => "ローカルファイルのヘッダーを調査中…";

export const stableDiffusionCppBrowser__scheduler = (): string => "スケジューラー";

export const stableDiffusionCppBrowser__seed = (): string => "シード";

export const stableDiffusionCppBrowser__select_component = (): string => "モデルファイルを選択";

export const stableDiffusionCppBrowser__select_saved_recipe = (): string => "保存済みファイルから選択";

export const stableDiffusionCppBrowser__selected = (): string => "選択中";

export const stableDiffusionCppBrowser__selected_model = (): string => "使用するモデル";

export const stableDiffusionCppBrowser__separate_components = (): string => "個別コンポーネント（詳細設定）";

export const stableDiffusionCppBrowser__show_all_weights = (): string => "未検証のローカル重みも表示（詳細設定）";

export const stableDiffusionCppBrowser__show_logs = (): string => "記録したログを表示";

export const stableDiffusionCppBrowser__steps = (): string => "生成ステップ数";

export const stableDiffusionCppBrowser__stopping_retained = (): string => "安全に中止しています…";

export const stableDiffusionCppBrowser__structural_match = (): string => "構造一致（重みの同一性は未検証）";

export const stableDiffusionCppBrowser__t5_file = (): string => "T5テキストエンコーダー";

export const stableDiffusionCppBrowser__uniform_image_warning = (): string => "単色の画素が返されました。意図した画像でなければ診断ログを確認してください。自動再生成は行っていません。";

export const stableDiffusionCppBrowser__unverified_candidate = (): string => "未検証";

export const stableDiffusionCppBrowser__vae_file = (): string => "画像デコーダー（VAE）";

export const stableDiffusionCppBrowser__vae_tile_size = (): string => "VAEタイルサイズ（潜在表現のピクセル）";

export const stableDiffusionCppBrowser__vae_tiling = (): string => "VAE（画像復元）のタイル処理";

export const stableDiffusionCppBrowser__validation_limits = (): string => "まずStable Diffusion 1.5、256〜512ピクセル、1枚で確認してください。実験的な統合のため、選択可能な解像度やモデルでのGPU推論成功を保証するものではありません。";

export const stableDiffusionCppBrowser__webgpu_required = (): string => "WebGPU、安全な接続環境、gzip展開、キャンバスの対応が必要です。";

export const stableDiffusionCppBrowser__weight_residency = (): string => '重みの保持場所';

export const stableDiffusionCppBrowser__weight_residency_auto = (): string => '自動（推奨）';

export const stableDiffusionCppBrowser__weight_residency_cpu = (): string => 'CPU バックの重み';

export const stableDiffusionCppBrowser__weight_residency_disk = (): string => 'ディスク再読込';

export const stableDiffusionCppBrowser__weight_residency_help = (): string => "「自動」は対応する重みを生成前にGPUへ読み込み、処理中はGPUに保持します。CPU・混合・ディスクは手動で選択できます。ネイティブ側で非対応の演算はCPUを使う場合があります。";

export const stableDiffusionCppBrowser__weight_residency_hybrid = (): string => '混合（テキスト/VAE は CPU、拡散はディスク）';

export const stableDiffusionCppBrowser__width = (): string => "幅";

export const toolCall__arguments = (): string => '引数';

export const toolCall__code = (): string => 'コード:';

export const toolCall__disable_wrap = (): string => '折り返しを無効化';

export const toolCall__enable_wrap = (): string => '折り返しを有効化';

export const toolCall__error = (): string => 'エラー';

export const toolCall__executing = (): string => '実行中...';

export const toolCall__hide_tool_executions = (): string => 'ツール実行を非表示';

export const toolCall__live_output = (): string => 'ライブ出力';

export const toolCall__loading_large_result = (): string => '大きな結果を読み込み中...';

export const toolCall__raw_json = (): string => '生の JSON';

export const toolCall__result = (): string => '結果';

export const toolCall__show_tools_count = ({ count }: { count: number }): string => `ツールを表示（${count}）`;

export const toolCall__tool_executions = (): string => 'ツール実行';

export const translation__add_term = (): string => "用語を追加";

export const translation__automatic_translation = (): string => '自動翻訳';

export const translation__automatic_translation_settings = (): string => '自動翻訳の設定';

export const translation__back_to_chats = (): string => "チャットに戻る";

export const translation__back_to_translation = (): string => "翻訳に戻る";

export const translation__candidate_models = (): string => '候補モデル';

export const translation__check_again = (): string => "再確認";

export const translation__checking_model = (): string => "モデルを確認中…";

export const translation__choose_model_to_start = (): string => "翻訳モデルを選んで開始してください。";

export const translation__choose_supported_languages = (): string => "このモデルが対応する言語を選んでください。";

export const translation__clear = (): string => "クリア";

export const translation__complete_glossary_entries = (): string => "用語集には原語と訳語の両方を入力してください。";

export const translation__copied = (): string => "コピーしました";

export const translation__copy = (): string => "コピー";

export const translation__copy_failed_select_text = (): string => "コピーできませんでした。訳文を選択してコピーしてください。";

export const translation__default_style = (): string => "モデルの既定値";

export const translation__delay_after_editing_ms = (): string => '入力後の待ち時間（ミリ秒）';
