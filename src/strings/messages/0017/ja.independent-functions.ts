export const imageComposition__input_structure_help = (): string => "YAMLは---で区切った各ドキュメントに、JSONLは各行に、1件分の設定をオブジェクトで記述します。promptは必須です。省略した項目は共通設定を使います。defaults・jobs・overridesの階層は作りません。";

export const imageComposition__input_values_help = (): string => "seedの固定値は引用符付きの文字列で、ランダムはnullで指定します。steps・guidance・vaeTileSizeにはautoも指定できます。";

export const imageComposition__multiple = (): string => "複数入力";

export const imageComposition__operation = (): string => "生成操作";

export const imageComposition__overrides = (): string => "個別設定";

export const imageComposition__parse = (): string => "内容を確認";

export const imageComposition__paste = (): string => "YAML / JSONLを貼り付け";

export const imageComposition__paste_help = (): string => "ファイルは不要です。内容から形式を自動判定します。各オブジェクトにpromptが必要です。";

export const imageComposition__pending_metadata = (): string => "生成操作の保存待ち";

export const imageComposition__random = (): string => "ランダムシード";

export const imageComposition__recover = (): string => "未完了の実行を中断済みにする";

export const imageComposition__recover_notice = (): string => "実行中・未保存結果を保持中のタブがない場合だけ、未完了の実行を中断済みにします。画像の再生成や保存済み画像の削除は行いません。";

export const imageComposition__reload = (): string => "保存済みの編集内容を読み直す";

export const imageComposition__reload_notice = (): string => "この編集画面の未保存の変更を破棄して、保存済みの内容を読み直しますか？ 生成済みの画像は変更されません。";

export const imageComposition__remove = (): string => "入力を削除";

export const imageComposition__replace = (): string => "一覧を置き換え";

export const imageComposition__replace_notice = (): string => "編集中の入力をすべて置き換えますか？保存済みの生成結果は変更しません。";

export const imageComposition__save_only = (): string => "保存だけを再試行します。推論は再実行せず、未開始の入力は中断済みにします。";

export const imageComposition__shared_negative_prompt = (): string => "共通のネガティブプロンプト";

export const imageComposition__single = (): string => "通常入力";

export const imageComposition__slot_help = (): string => "既存のモデル設定で構成を選び、各スロットに割り当ててください。指定のない入力は共通のモデル構成を使います。";

export const imageComposition__summary = ({ requests, images }: { requests: number, images: number }): string => `${requests}件の入力・合計${images}枚`;

export const imageComposition__unassigned = (): string => "割り当てが必要";

export const imageComposition__unsupported = (): string => "複数入力には画像の永続保存と、事前準備に対応した生成エンジンが必要です。";

export const imageComposition__up = (): string => "上へ移動";

export const imageGeneration__action_applied = (): string => "下書きに反映しました。この画面を閉じると編集を続けられます。";

export const imageGeneration__active_images = (): string => "通常の画像";

export const imageGeneration__actual_seed = (): string => "実際のシード";

export const imageGeneration__add_tag = (): string => "タグを付ける";

export const imageGeneration__after = (): string => "変更後";

export const imageGeneration__all_images = (): string => "すべての画像";

export const imageGeneration__all_tags = (): string => "すべてのタグ";

export const imageGeneration__apply_tag = (): string => "この画像のタグを付け外し";

export const imageGeneration__apply_this_setting = (): string => 'この項目だけ適用';

export const imageGeneration__apply_to_next_run = (): string => '次回の生成に適用';

export const imageGeneration__archive = (): string => "アーカイブ";

export const imageGeneration__archive_help = (): string => "アーカイブしても画像やタグは残ります。「アーカイブ済み」で確認・復元できます。";

export const imageGeneration__archive_run = (): string => "この生成分をアーカイブ";

export const imageGeneration__archived_images = (): string => "アーカイブ済み";

export const imageGeneration__assistant = (): string => "チャット";

export const imageGeneration__assistant_help = (): string => "既存のチャットで翻訳やプロンプト改善を相談できます。制作文脈の読み取りとプロンプトの編集はツールと許可を通じて行います。画像は自動生成しません。";

export const imageGeneration__assistant_privacy = (): string => "文脈は接続先のモデルへ送られます。会話は通常のチャット画面でも確認できます。";

export const imageGeneration__attach_chat = (): string => "既存のチャットを接続";

export const imageGeneration__back_to_chats = (): string => "チャットに戻る";

export const imageGeneration__batch_failed = ({ succeeded, failed }: { succeeded: number; failed: number }): string => `${succeeded}件を完了し、${failed}件が失敗しました。完了した変更は保存されています。再読込後に再試行してください。`;

export const imageGeneration__before = (): string => "変更前";

export const imageGeneration__cancelled = (): string => "キャンセル済み";

export const imageGeneration__capture_for_assistant = (): string => "プロンプト相談を接続するにはセッションを作成してください。";

export const imageGeneration__change_chat = (): string => "接続するチャットを変更";

export const imageGeneration__chat_help = (): string => "チャットの使い方";

export const imageGeneration__choose_chat_help = (): string => "既存のチャットを選ぶと、この画面で会話できます。接続するチャットはいつでも変更できます。";

export const imageGeneration__clear_selection = (): string => "選択を解除";

export const imageGeneration__close_chat = (): string => "チャットを閉じる";

export const imageGeneration__close_details = (): string => "詳細を閉じる";

export const imageGeneration__compare = (): string => "比較";

export const imageGeneration__compare_equal = (): string => "同じ設定も表示";

export const imageGeneration__compare_help = (): string => "一覧から2枚選択します。現在の下書きではなく、保存された生成設定を比較します。";

export const imageGeneration__compare_notice = (): string => "保存された設定を比較します。同じ設定でも、実行環境・バージョン・モデルファイルの変更によって同一画像になるとは限りません。";

export const imageGeneration__completed = (): string => "完了";

export const imageGeneration__copied = (): string => "コピーしました";

export const imageGeneration__copy_failed = (): string => "コピーできませんでした。テキストを選択してコピーしてください。";

export const imageGeneration__copy_negative_prompt = (): string => "ネガティブプロンプトをコピー";

export const imageGeneration__copy_prompt = (): string => "プロンプトをコピー";

export const imageGeneration__copy_settings = (): string => "設定をコピー";

export const imageGeneration__count_help = (): string => "同じ設定で、シードを変えて順番に生成します。";

export const imageGeneration__create_and_connect_chat = (): string => "新しいチャットを作成して接続";

export const imageGeneration__create_chat_in_group = ({ name }: { name: string }): string => `「${name}」にチャットを作成`;

export const imageGeneration__current_value = (): string => '現在の値';

export const imageGeneration__delete_images = (): string => "画像を完全に削除";

export const imageGeneration__delete_images_notice = ({ count }: { count: number }): string => `${count}枚の画像と保存済みプレビューを完全に削除しますか？画像本体のBinaryObjectも削除されます。同じファイルを参照するチャットや他の生成でも表示・再利用できなくなります。初期画像・参照画像やモデルをたどって削除することはありません。元に戻せません。画像を残す場合はアーカイブを使ってください。`;

export const imageGeneration__delete_session = (): string => "セッションを削除";

export const imageGeneration__delete_session_notice = ({ title }: { title: string }): string => `「${title}」の生成履歴・下書き・画像のタグ付けを削除します。画像ファイルと接続したチャットは削除しません。この操作は元に戻せません。必要な内容は先にエクスポートしてください。`;

export const imageGeneration__detach = (): string => "チャットを切り離す";

export const imageGeneration__dock_chat = (): string => "右側に固定";

export const imageGeneration__draft_dirty = (): string => "下書きに未保存の変更があります";

export const imageGeneration__draft_failed = (): string => "下書きを保存できませんでした";

export const imageGeneration__draft_saved = (): string => "下書きを保存済み";

export const imageGeneration__draft_saving = (): string => "下書きを保存中…";

export const imageGeneration__editor = (): string => "生成設定";

export const imageGeneration__empty_gallery = (): string => "生成した画像がここに並びます。同じセッション内でプロンプトやモデルを自由に変更できます。";

export const imageGeneration__execution = (): string => "実行状態・プレビュー・一時的な結果";

export const imageGeneration__export_cancelled = (): string => "書き出しをキャンセルしました。";

export const imageGeneration__export_notice = (): string => "プロンプト・ローカルモデルのパス・入出力画像を含みます。モデルの重みは含めません。";

export const imageGeneration__export_session = (): string => "セッションを書き出す";

export const imageGeneration__exporting = (): string => "書き出し中…";

export const imageGeneration__failed = (): string => "失敗";

export const imageGeneration__favorite = (): string => "お気に入り";

export const imageGeneration__finish_session_work_before_deleting = (): string => "このセッションの生成を完了または停止し、保存待ちの画像を処理してから削除してください。";

export const imageGeneration__float_chat = (): string => "重ねて表示";

export const imageGeneration__gallery = (): string => "画像一覧";

export const imageGeneration__generation_session = (): string => "生成先セッション";

export const imageGeneration__images = (): string => "1回の生成枚数";

export const imageGeneration__initial_image = (): string => "初期画像にする";

export const imageGeneration__inspect = (): string => "画像の詳細";

export const imageGeneration__interrupted = (): string => "中断";

export const imageGeneration__interrupted_help = (): string => "未完了の試行は、別タブで生成中か、中断された可能性があります。保存済み画像はそのまま利用できます。";

export const imageGeneration__leave_warning = (): string => "生成中、または未保存のデータがあります。移動すると生成が停止し、未保存の画像や編集内容が失われる場合があります。移動しますか？";

export const imageGeneration__lineage = (): string => "派生元";

export const imageGeneration__load_more = (): string => "さらに表示";

export const imageGeneration__loading = (): string => "読み込み中…";

export const imageGeneration__manage_tags = (): string => "タグを管理";

export const imageGeneration__model_parameter_inspection_failed = (): string => 'モデルを確認できなかったため、自動設定を決定できません。モデルをもう一度確認するか、値を数値で指定してください。';

export const imageGeneration__more_execution = (): string => "プレビュー・一時的な結果・診断を表示";

export const imageGeneration__name = (): string => "Image Generation";

export const imageGeneration__new_session = (): string => "新しいセッション";

export const imageGeneration__new_tag = (): string => "新しいタグ";

export const imageGeneration__newest_first = (): string => "新しい順";

export const imageGeneration__next_image = (): string => "次の画像";

export const imageGeneration__next_unavailable = (): string => "さらに表示すると、続きの画像を確認できます。";

export const imageGeneration__no_chat = (): string => "未接続";

export const imageGeneration__no_chat_choices = (): string => "一致するチャットやグループはありません。ここから新規作成するか、検索条件を変えてください。";

export const imageGeneration__no_sessions = (): string => "生成すると最初のセッションが作られます。";

export const imageGeneration__notice_body = (): string => "大切な画像・プロンプト・設定は、Naidanの外にも保存してください。実験的な保存形式は、移行処理なしで変更される場合があります。";

export const imageGeneration__notice_dismiss = (): string => "確認しました。今後は表示しない";

export const imageGeneration__notice_title = (): string => "画像生成は実験的な機能です";

export const imageGeneration__open_assistant_chat = (): string => "チャットと接続";

export const imageGeneration__open_chat = (): string => "通常のチャットを開く";

export const imageGeneration__other_session_running = (): string => '別のセッションで生成中';

export const imageGeneration__parameters = (): string => "保存した生成設定";

export const imageGeneration__pending_deletions = (): string => "完全な削除が終わっていない画像があります。再試行してファイルの削除を完了してください。";

export const imageGeneration__pending_save = (): string => "保存できませんでした。完成した画像を保持しています。再保存またはダウンロードするまで、この画面を閉じないでください。";

export const imageGeneration__preview_empty = (): string => "生成中のプレビューはここに表示されます。完成した画像は下のギャラリーに追加されます。";

export const imageGeneration__previous_image = (): string => "前の画像";

export const imageGeneration__progress_only = (): string => '進捗のみ';

export const imageGeneration__prompt_edit = (): string => "Image Generationのプロンプトを変更";

export const imageGeneration__queued = (): string => "実行待ち";

export const imageGeneration__recommended_value = (): string => '推奨';

export const imageGeneration__reference_image = (): string => "参照画像にする";

export const imageGeneration__refresh = (): string => "再読み込み";

export const imageGeneration__remove_tag = (): string => "タグを外す";

export const imageGeneration__rename = (): string => "名前を変更";

export const imageGeneration__rename_session = (): string => "セッション名を変更";

export const imageGeneration__rename_tag = (): string => "タグ名を変更";

export const imageGeneration__restore = (): string => "復元";

export const imageGeneration__restore_run = (): string => "この生成分を復元";

export const imageGeneration__retry_deletions = (): string => "削除を再試行";

export const imageGeneration__reuse_prompt = (): string => "プロンプトだけ再利用";

export const imageGeneration__reuse_settings = (): string => "保存した設定を再利用";

export const imageGeneration__review = (): string => "1枚ずつ確認";

export const imageGeneration__run_empty = (): string => "この試行にはまだ保存済み画像がありません。";

export const imageGeneration__run_status = (): string => "実行状態";

export const imageGeneration__running = (): string => "生成中";

export const imageGeneration__runs = (): string => "試行ごと";

export const imageGeneration__save_retry = (): string => "再生成せずに保存を再試行";

export const imageGeneration__saving_required = (): string => "下書きの保存に成功してから書き出してください。";

export const imageGeneration__search_chats = (): string => "チャットやグループを検索";

export const imageGeneration__search_images = (): string => "プロンプト・モデルで検索";

export const imageGeneration__select_compare = (): string => "比較対象に選択（2枚まで）";

export const imageGeneration__select_image = (): string => "画像を選択";

export const imageGeneration__select_loaded = (): string => "表示中の画像をすべて選択";

export const imageGeneration__selected_images = ({ count }: { count: number }): string => `${count}枚を選択中`;

export const imageGeneration__session_deletion_pending = (): string => "削除待ち・再試行できます";

export const imageGeneration__session_unavailable = (): string => "この画像生成セッションは削除されたか、読み込めません。別のセッションを選ぶか、新しく作成してください。";

export const imageGeneration__sessions = (): string => "セッション";

export const imageGeneration__show_connected_chat = (): string => "チャットを開く";

export const imageGeneration__storage_required = (): string => "セッションの保存にはブラウザストレージ（OPFS）が必要です。一時的な生成は引き続き利用できます。";

export const imageGeneration__suggested_value = (): string => '目安';

export const imageGeneration__tag_rules = (): string => "タグは全セッション共通です。名前の変更は全画像に反映されます。日本語・絵文字を使えます。@は予約済みです。";

export const imageGeneration__tags = (): string => "タグ";

export const imageGeneration__translation_add_header = (): string => "ヘッダーを追加";

export const imageGeneration__translation_cancelled = (): string => "翻訳を中止しました。";

export const imageGeneration__translation_choose_model = (): string => "下の翻訳設定または全体設定でモデルを指定してください。";

export const imageGeneration__translation_close = (): string => "翻訳を閉じる";

export const imageGeneration__translation_copy = (): string => "訳文をコピー";

export const imageGeneration__translation_default_settings = (): string => "プロンプトの翻訳";

export const imageGeneration__translation_defaults_help = (): string => "画像生成の全セッションで使う既定の接続先";

export const imageGeneration__translation_effective = (): string => "翻訳の送信先";

export const imageGeneration__translation_endpoint = (): string => "翻訳の接続先";

export const imageGeneration__translation_header_name = (): string => "ヘッダー名";

export const imageGeneration__translation_header_value = (): string => "ヘッダー値";

export const imageGeneration__translation_headers = (): string => "リクエストヘッダー";

export const imageGeneration__translation_inherit = (): string => "継承する";

export const imageGeneration__translation_language = (): string => "翻訳先の言語";

export const imageGeneration__translation_loading_model = (): string => '翻訳モデルを読み込み中';

export const imageGeneration__translation_model = (): string => "翻訳モデル（空欄で継承）";

export const imageGeneration__translation_partial = (): string => '翻訳途中・未完了';

export const imageGeneration__translation_previous_source = (): string => '以前のプロンプトの翻訳';

export const imageGeneration__translation_priority = (): string => "翻訳の設定は、セッション → 画像生成の設定 → 全体設定の順で項目ごとに解決します。空欄は継承です。通常のチャット設定は変更しません。";

export const imageGeneration__translation_processing_input = (): string => 'プロンプトを処理中';

export const imageGeneration__translation_profile = (): string => "接続プロファイルからコピー";

export const imageGeneration__translation_read_only = (): string => "元のプロンプトは変更せず、訳文を表示します。翻訳時にこのテキストだけを選択した接続先へ送信します。チャットには保存せず、最近の訳文はこのページを開いている間だけ保持します。";

export const imageGeneration__translation_remove_header = (): string => "ヘッダーを削除";

export const imageGeneration__translation_reset = (): string => "すべて継承に戻す";

export const imageGeneration__translation_result = (): string => "訳文";

export const imageGeneration__translation_running = (): string => "翻訳中…";

export const imageGeneration__translation_save_settings = (): string => "翻訳設定を保存";

export const imageGeneration__translation_session_settings = (): string => "このセッションの翻訳設定";

export const imageGeneration__translation_settings_not_saved = (): string => "翻訳設定を保存できませんでした。再試行してから翻訳してください。";

export const imageGeneration__translation_source_text = (): string => "原文";

export const imageGeneration__translation_start = (): string => "翻訳する";

export const imageGeneration__translation_waiting = (): string => 'エンジンの空きを待っています';

export const imageGeneration__unfavorite = (): string => "お気に入りから外す";

export const imageGeneration__vae_tile_inspection_failed = (): string => "モデルを確認できなかったため、自動タイルサイズを決定できません。もう一度モデルを確認するか、タイルサイズを数値で指定してください。";

export const imageGeneration__view_translation = (): string => "翻訳を見る";

export const imageGeneration__viewing_other = (): string => "別のセッションを閲覧中です。現在の生成が完了すると編集できます。出力は生成を開始したセッションに保存されます。";

export const imageGeneration__visual_progress = (): string => 'ビジュアル表示';

export const launcher__all = (): string => "すべて";

export const launcher__audio_drama = (): string => "音声ドラマ";

export const launcher__audio_generation = (): string => "音声生成";

export const launcher__audio_transcription = (): string => "音声から文字起こし";
