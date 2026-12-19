export const fileExplorer__addition_count = ({ count }: { count: number }): string => `追加 ${count.toLocaleString()}件`;

export const fileExplorer__analyzing_zip = (): string => 'ZIPアーカイブを解析しています…';

export const fileExplorer__archive_name = (): string => 'アーカイブ名';

export const fileExplorer__binary_file = (): string => 'バイナリファイル';

export const fileExplorer__blocked_count = ({ count }: { count: number }): string => `配置不可 ${count.toLocaleString()}件`;

export const fileExplorer__browse_archive_contents = (): string => "中身を表示";

export const fileExplorer__byte_count = ({ count }: { count: number }): string => `${count.toLocaleString()}バイト`;

export const fileExplorer__cannot_be_placed = (): string => '配置不可';

export const fileExplorer__chat_file_system = (): string => 'チャットのファイルシステム';

export const fileExplorer__close = (): string => '閉じる';

export const fileExplorer__close_preview = (): string => 'プレビューを閉じる';

export const fileExplorer__column_view = (): string => 'カラム表示';

export const fileExplorer__copy = (): string => 'コピー';

export const fileExplorer__could_not_save_file = (): string => 'ファイルを保存できませんでした。';

export const fileExplorer__create = (): string => '作成';

export const fileExplorer__creating_archive = (): string => '作成中…';

export const fileExplorer__cut = (): string => '切り取り';

export const fileExplorer__delete = (): string => '削除';

export const fileExplorer__delete_confirmation = ({ label }: { label: string }): string => `${label}を完全に削除しますか？この操作は元に戻せません。`;

export const fileExplorer__delete_file = (): string => 'ファイルを削除';

export const fileExplorer__delete_folder = (): string => 'フォルダを削除';

export const fileExplorer__delete_items = (): string => '項目を削除';

export const fileExplorer__discard_changes = (): string => '変更を破棄';

export const fileExplorer__download = (): string => 'ダウンロード';

export const fileExplorer__download_directory = (): string => 'ディレクトリをダウンロード';

export const fileExplorer__edit_as_text = (): string => 'テキストとして編集';

export const fileExplorer__edit_source = (): string => 'ソースを編集';

export const fileExplorer__empty = (): string => '空';

export const fileExplorer__empty_folder = (): string => 'このフォルダに項目はありません';

export const fileExplorer__enter_a_name_for_the_new_file = (): string => '新しいファイルの名前を入力してください:';

export const fileExplorer__enter_a_name_for_the_new_folder = (): string => '新しいフォルダの名前を入力してください:';

export const fileExplorer__enter_the_file_path = (): string => 'このファイルエクスプローラー内の保存先のパスを入力してください。';

export const fileExplorer__entry_info = ({ name, kind, size, path }: { name: string; kind: string; size: string; path: string }): string => `${name}\n種類: ${kind}\nサイズ: ${size}\nパス: ${path}`;

export const fileExplorer__exclude_items = (): string => '除外する項目';

export const fileExplorer__exclude_items_help = (): string => '除外するファイルまたはサブディレクトリを指定できます。ディレクトリを指定すると、その配下もすべて除外されます。';

export const fileExplorer__existing = (): string => '既存';

export const fileExplorer__extract_and_place = (): string => '展開して配置';

export const fileExplorer__extract_and_place_description = (): string => 'ZIPの内容を展開します。ZIPファイル自体は保存しません。';

export const fileExplorer__failed_to_copy_items = ({ errorMessage }: { errorMessage: string }): string => `項目をコピーできませんでした: ${errorMessage}`;

export const fileExplorer__failed_to_create_file = ({ errorMessage }: { errorMessage: string }): string => `ファイルを作成できませんでした: ${errorMessage}`;

export const fileExplorer__failed_to_create_folder = ({ errorMessage }: { errorMessage: string }): string => `フォルダを作成できませんでした: ${errorMessage}`;

export const fileExplorer__failed_to_delete = ({ errorMessage }: { errorMessage: string }): string => `削除できませんでした: ${errorMessage}`;

export const fileExplorer__failed_to_download = ({ errorMessage }: { errorMessage: string }): string => `ダウンロードできませんでした: ${errorMessage}`;

export const fileExplorer__failed_to_load_directory = ({ errorMessage }: { errorMessage: string }): string => `ディレクトリを読み込めませんでした: ${errorMessage}`;

export const fileExplorer__failed_to_load_exclusion_suggestions = (): string => '除外候補を読み込めませんでした';

export const fileExplorer__failed_to_move_items = ({ errorMessage }: { errorMessage: string }): string => `項目を移動できませんでした: ${errorMessage}`;

export const fileExplorer__failed_to_rename = ({ errorMessage }: { errorMessage: string }): string => `名前を変更できませんでした: ${errorMessage}`;

export const fileExplorer__failed_to_upload_files = ({ errorMessage }: { errorMessage: string }): string => `ファイルをアップロードできませんでした: ${errorMessage}`;

export const fileExplorer__file = (): string => 'ファイル';

export const fileExplorer__file_explorer_opfs = (): string => 'ファイルエクスプローラー（OPFS）';

export const fileExplorer__file_information = (): string => 'ファイル情報';

export const fileExplorer__file_is_empty = (): string => 'このファイルは空です。';

export const fileExplorer__file_is_too_large_to_preview = (): string => 'ファイルが大きすぎるためプレビューできません';

export const fileExplorer__file_saved = (): string => 'ファイルを保存しました';

export const fileExplorer__file_tree = (): string => 'ファイルツリー';

export const fileExplorer__file_view = (): string => 'ツリーと内容';

export const fileExplorer__filter_by_name = (): string => '名前で絞り込み...';

export const fileExplorer__folder = (): string => 'フォルダ';

export const fileExplorer__folder_is_no_longer_available = (): string => 'このフォルダは利用できなくなりました。移動または削除されたか、ブラウザでアクセス権が取り消された可能性があります。';

export const fileExplorer__format = (): string => '形式';

export const fileExplorer__get_info = (): string => '情報を見る';

export const fileExplorer__go_back = (): string => '戻る';

export const fileExplorer__hide_preview = (): string => 'プレビューを隠す';

export const fileExplorer__icon_view = (): string => 'アイコン表示';

export const fileExplorer__invalid_file_path = (): string => '無効なファイルパスです';

export const fileExplorer__item_count_label = ({ count }: { count: number }): string => `${count}件`;

export const fileExplorer__list_view = (): string => 'リスト表示';

export const fileExplorer__load_anyway = (): string => 'それでも読み込む';

export const fileExplorer__locked_click_to_unlock = (): string => 'ロック中 — クリックして解除';

export const fileExplorer__maximize_editor = (): string => 'エディタを最大化';

export const fileExplorer__merge_count = ({ count }: { count: number }): string => `マージ ${count.toLocaleString()}件`;

export const fileExplorer__modified = (): string => '更新日時';

export const fileExplorer__modified_label = (): string => '更新日時:';

export const fileExplorer__name = (): string => '名前';

export const fileExplorer__new_file = (): string => '新しいファイル';

export const fileExplorer__new_file_unlock_to_enable = (): string => '新しいファイル（ロック解除で有効）';

export const fileExplorer__new_folder = (): string => '新しいフォルダ';

export const fileExplorer__new_folder_unlock_to_enable = (): string => '新しいフォルダ（ロック解除で有効）';

export const fileExplorer__next_zip = (): string => '次のZIP';

export const fileExplorer__no_file_preview = (): string => 'このファイルはプレビューできません。';

export const fileExplorer__no_matching_items = (): string => '一致する項目はありません';

export const fileExplorer__not_changed_yet = (): string => 'まだ変更されていません';

export const fileExplorer__open = (): string => '開く';

export const fileExplorer__open_in_transcription = (): string => '文字起こしで開く';

export const fileExplorer__optional = (): string => '任意';

export const fileExplorer__overwrite_count = ({ count }: { count: number }): string => `上書き ${count.toLocaleString()}件`;

export const fileExplorer__paste = (): string => '貼り付け';

export const fileExplorer__place_contents_here = (): string => '中身を現在の場所へ展開';

export const fileExplorer__place_contents_here_description = ({ name }: { name: string }): string => `${name}/ は作らず、その中身を現在の場所へ直接配置します。`;

export const fileExplorer__place_directory_itself = (): string => 'ディレクトリごと展開';

export const fileExplorer__place_directory_itself_description = ({ name }: { name: string }): string => `${name}/ を作成し、その中へファイルを配置します。`;

export const fileExplorer__place_zip_file_as_is = (): string => 'ZIPファイルのまま配置';

export const fileExplorer__place_zip_file_as_is_description = (): string => 'ZIPを展開せず、そのまま現在のディレクトリへ保存します。';

export const fileExplorer__placement_method = (): string => '配置方法';

export const fileExplorer__placement_preview = (): string => '配置後のプレビュー';

export const fileExplorer__planned_addition = (): string => '追加予定';

export const fileExplorer__planned_merge = (): string => 'マージ予定';

export const fileExplorer__planned_overwrite = (): string => '上書き予定';

export const fileExplorer__preview = (): string => 'プレビュー';

export const fileExplorer__read_only = (): string => '読み取り専用';

export const fileExplorer__refresh = (): string => '更新';

export const fileExplorer__relative_path = (): string => '相対パスを入力';

export const fileExplorer__rename = (): string => '名前を変更';

export const fileExplorer__restore_editor_size = (): string => 'エディタのサイズを戻す';

export const fileExplorer__root_directory_handling = ({ name }: { name: string }): string => `${name}/ の扱い`;

export const fileExplorer__save = (): string => '保存';

export const fileExplorer__save_as = (): string => '別名で保存';

export const fileExplorer__save_changes_before_leaving = (): string => '移動する前に変更を保存しますか？';

export const fileExplorer__search = (): string => '検索';

export const fileExplorer__select_a_file = (): string => 'ファイルを選択';

export const fileExplorer__select_all = (): string => 'すべて選択';

export const fileExplorer__selected_count_label = ({ count }: { count: number }): string => `${count}件選択`;

export const fileExplorer__show_preview = (): string => 'プレビューを表示';

export const fileExplorer__size = (): string => 'サイズ';

export const fileExplorer__size_label = (): string => 'サイズ:';

export const fileExplorer__status = (): string => '状態';

export const fileExplorer__type = (): string => '種類';

export const fileExplorer__type_to_narrow_results = (): string => '入力して候補を絞り込んでください';

export const fileExplorer__unlock_to_enable = (): string => 'ロックを解除すると有効になります';

export const fileExplorer__unlocked_click_to_lock = (): string => 'ロック解除済み — クリックしてロック';

export const fileExplorer__unsupported_items_were_skipped = ({ count }: { count: number }): string => `未対応の項目${count.toLocaleString()}件をスキップしました。`;

export const fileExplorer__upload_files = (): string => 'ファイルをアップロード';

export const fileExplorer__upload_files_unlock_to_enable = (): string => 'ファイルをアップロード（ロック解除で有効）';

export const fileExplorer__uploading = (): string => 'アップロード中…';

export const fileExplorer__view_bytes = (): string => "バイト表示";

export const fileExplorer__view_source = (): string => 'ソースを表示';

export const fileExplorer__zip_archive = (): string => 'ZIPアーカイブ';

export const fileExplorer__zip_cannot_be_extracted = (): string => 'このアーカイブは展開できません。ZIPファイルのまま配置することはできます。';

export const fileExplorer__zip_file_upload = (): string => 'ZIPファイルのアップロード';

export const fileExplorer__zip_upload_preview_outdated = (): string => '配置先が変更されたため、プレビューを更新しました。';

export const formatSettingsSourceLabel__default = (): string => 'デフォルト';

export const formatSettingsSourceLabel__none = (): string => 'なし';

export const formatSettingsSourceLabel__value_from_chat = ({ value }: { value: string }): string => `チャット: ${value}`;

export const formatSettingsSourceLabel__value_from_global = ({ value }: { value: string }): string => `グローバル: ${value}`;

export const formatSettingsSourceLabel__value_from_group = ({ value }: { value: string }): string => `チャットグループ: ${value}`;

export const imageBenchmark__archive_saved = (): string => "計測ZIPを保存しました";

export const imageBenchmark__available_models = (): string => "ローカルモデルの構成";

export const imageBenchmark__cancelled = (): string => "中止";

export const imageBenchmark__check_plan = (): string => "構成が揃ったモデルと有効な設定を選択してください（最大100実行・シード固定）。再計測する前に前回の結果を消去してください。";

export const imageBenchmark__cold = (): string => "初回・新規Worker";

export const imageBenchmark__cold_then_warm = (): string => "モデルごとに初回、その後は常駐";

export const imageBenchmark__cooldown = (): string => "各実行前の待機（秒）";

export const imageBenchmark__defaults_help = (): string => "解像度・ステップ数・プロンプト・シードは、個別に変更しない限り共通です。同じステップ数でも計算量や品質は同じとは限りません。モデル固有の引数は詳細で確認できます。";

export const imageBenchmark__diagnostics = (): string => '調査ツール';

export const imageBenchmark__download_zip = (): string => "計測結果をZIPで保存";

export const imageBenchmark__effective_request = (): string => "実際の設定と構成ファイル";

export const imageBenchmark__elapsed = (): string => "経過時間";

export const imageBenchmark__environment_notes = (): string => "環境メモ（機種・電源設定・同時実行など）";

export const imageBenchmark__export_privacy = (): string => "ZIPにはローカルのファイル名・設定・モデル引数・環境メモと、任意の画像が含まれます。共有前に確認してください。プロンプトは初期設定では含めません。";

export const imageBenchmark__exporting = (): string => "ZIPを作成中…";

export const imageBenchmark__failed = (): string => "失敗";

export const imageBenchmark__fairness = (): string => "計測前に通常生成の常駐モデルを解放し、モデルを切り替えるたびにWorkerを終了します。ブラウザやOSのキャッシュ、他のアプリ、温度、GPUメモリの回収時期までは制御しません。";

export const imageBenchmark__fresh_each = (): string => "毎回Workerを作り直す";

export const imageBenchmark__freshness_warning = (): string => "予定したWorker再利用と異なります。ログを確認してください。";

export const imageBenchmark__include_input_images_in_zip = (): string => "元の入力画像をZIPに含める";

export const imageBenchmark__include_prompts = (): string => "書き出す設定にプロンプトを含める";

export const imageBenchmark__introduction = (): string => "ローカルモデルを順番に実行し、初回と常駐後を分けて記録します。開始するまで推論は行いません。";

export const imageBenchmark__keep_images = (): string => "最終PNGをZIP用に保持";

export const imageBenchmark__limits = (): string => "1回の計測は最大100実行です。PNGは合計128 MiBまで保持し、省略した場合も記録します。結果は保存するまでメモリ上だけにあります。";

export const imageBenchmark__listed_order = (): string => "表示順";

export const imageBenchmark__model_load = (): string => "モデル読込";

export const imageBenchmark__model_sampling_defaults = (): string => "モデル別のガイダンスとサンプラーを使用";

export const imageBenchmark__new_measurement = (): string => "結果を消去して新しく計測";

export const imageBenchmark__no_models = (): string => "ローカルの画像モデルがありません。先に生成タブで読み込むかダウンロードしてください。";

export const imageBenchmark__order = (): string => "モデルの順序";

export const imageBenchmark__override = (): string => "個別に変更";

export const imageBenchmark__overrides = (): string => "モデルごとの個別設定";

export const imageBenchmark__protocol = (): string => "計測方法";

export const imageBenchmark__queued = (): string => "待機中";

export const imageBenchmark__results = (): string => "計測結果";

export const imageBenchmark__reverse_order = (): string => "逆順";

export const imageBenchmark__run = (): string => "実行";

export const imageBenchmark__running = (): string => "実行中";

export const imageBenchmark__runs_per_model = (): string => "モデルごとの実行回数（初回を含む）";

export const imageBenchmark__sampling = (): string => "サンプリング";

export const imageBenchmark__select_all = (): string => "利用可能なものをすべて選択";

export const imageBenchmark__select_none = (): string => "選択を解除";

export const imageBenchmark__shared_settings = (): string => "共通設定";

export const imageBenchmark__skipped = (): string => "未実行";

export const imageBenchmark__start = (): string => "計測を開始";

export const imageBenchmark__stop = (): string => "中止してWorkerを解放";

export const imageBenchmark__succeeded = (): string => "成功";

export const imageBenchmark__timeout = (): string => "実行ごとの制限時間（秒・0で無制限）";

export const imageBenchmark__unavailable_components = (): string => "構成ファイルが不足、または非互換";

export const imageBenchmark__warm = (): string => "常駐後";

export const imageComposition__add = (): string => "入力を追加";

export const imageComposition__append = (): string => "一覧に追加";

export const imageComposition__assign = (): string => "現在のモデル構成を割り当て";

export const imageComposition__assigned = (): string => "割り当て済み";

export const imageComposition__auto = (): string => "自動";

export const imageComposition__copy_example = ({ format }: { format: string }): string => `${format}のサンプルをコピー`;

export const imageComposition__down = (): string => "下へ移動";

export const imageComposition__download_results = (): string => "結果をZIPで保存";

export const imageComposition__duplicate = (): string => "複製";

export const imageComposition__export_notice = (): string => "この生成操作の保存済み・生成確認済み画像を、アーカイブ済みも含めてまとめます。入力画像・途中プレビュー・接続情報・モデルのパスは含みません。プロンプトと生成パラメーターは含まれます。保存開始時点の画像をまとめます。その後に完成した画像は次回のZIPに含まれます。";

export const imageComposition__generate = (): string => "まとめて生成";

export const imageComposition__help = (): string => "各入力は指定した項目だけ上書きし、それ以外は共通設定を使います。一覧の順に実行し、失敗・中止時は後続も停止します。";

export const imageComposition__inherit = (): string => "共通設定を使う";

export const imageComposition__input_examples = (): string => "入力形式とサンプル";

export const imageComposition__input_models_help = (): string => "別のモデル構成を使う場合はuiModelConfigurationSlotを指定し、取り込み後に画面でそのスロットへモデル構成を割り当てます。";
