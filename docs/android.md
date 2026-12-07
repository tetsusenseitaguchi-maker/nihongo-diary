# Android 版の出し方

アプリの中身は iOS と同じく nihongodiary.app をそのまま表示します（`capacitor.config.ts` の `server.url`）。
Web を更新すれば Android にも反映されるので、この手順が必要なのは最初の1回と、ネイティブ部分を変えたときだけです。

## 1. Google Play の開発者登録（1回だけ）

- https://play.google.com/console/signup で「個人」アカウントを作る（25ドル・本人確認あり）。
- 本人確認が終わるまで数日かかることがあります。

## 2. アップロード鍵を作って GitHub に登録（1回だけ）

アップロード鍵は「このアプリを出しているのは本人です」と示すハンコです。**誰にも送らない・どこにも貼らない**でください（GitHub の Secrets 画面だけは例外です）。

実際に使っているのは、openssl で作った **.p12 ファイル**です（Java のインストールがいらないため）。Mac のターミナルで実行します：

```bash
cd ~/Desktop
openssl req -x509 -newkey rsa:2048 -days 10000 -nodes \
  -keyout upload-key.pem -out upload-cert.pem -subj "/CN=Nihongo Diary"
openssl pkcs12 -export -name upload \
  -inkey upload-key.pem -in upload-cert.pem -out nihongo-upload.p12
rm upload-key.pem upload-cert.pem
```

- 2つ目のコマンドでパスワードを2回聞かれます。自分で決めて、パスワード管理アプリに保存してください。
- `-name upload` が鍵の名前（エイリアス）になります。下の `ANDROID_KEY_ALIAS` と同じにします。
- 最後の `rm` で、鍵の中身がむき出しの一時ファイルを消しています。

ワークフローは Java 21 で動いていて、.p12 をそのまま読めます（中で `upload.jks` という名前に置いていますが、形式は自動で判別されます）。

<details>
<summary>Java（keytool）で .jks を作る場合</summary>

```bash
cd ~/Desktop
keytool -genkeypair -v -keystore nihongo-upload.jks -alias upload \
  -keyalg RSA -keysize 2048 -validity 10000
```

「Unable to locate a Java Runtime」と出たら、https://adoptium.net から Temurin をインストールします。以下の手順はファイル名を .jks に読み替えてください。
</details>

できたファイルを文字に変換して、クリップボードにコピーします：

```bash
base64 -i ~/Desktop/nihongo-upload.p12 | pbcopy
```

GitHub のリポジトリで **Settings → Secrets and variables → Actions → New repository secret** を開き、次の4つを登録します。

| Name | 値 |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | いまコピーしたもの（⌘V で貼る） |
| `ANDROID_KEYSTORE_PASSWORD` | 決めたパスワード |
| `ANDROID_KEY_ALIAS` | `upload` |
| `ANDROID_KEY_PASSWORD` | 決めたパスワード（同じもの。.p12 は鍵とファイルのパスワードが同じです） |

`nihongo-upload.p12` はデスクトップから安全な場所（パスワード管理アプリの添付など）に移しておきます。
なくしても Play Console から鍵のリセットを申請できますが、手間がかかります。

## 3. ストア用ファイル（.aab）を作る

GitHub の **Actions → Android → Run workflow** を押します。
10分ほどで終わるので、その実行ページの下にある **Artifacts → android-release-aab** をダウンロードします（zip の中に .aab が入っています）。

## 4. クローズドテスト（新しい個人アカウントは必須）

- Play Console でアプリを作成 → **テスト → クローズドテスト** に .aab をアップロードします。
- テスターを **12人以上**集め、**14日間連続**でオプトインしたままにしてもらいます（毎日使う必要はありません）。
- 内部テストやオープンテストは、この14日にはカウントされません。
- 期間中に何度もビルドを上げ直さないほうが安全です。

## 5. 本番公開を申請

14日たったら、Play Console の質問（テストの内容・アプリの説明など）に具体的に答えて申請します。
