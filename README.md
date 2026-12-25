# TsuriCast

Laravel 13 のアプリケーション。ローカル開発は Docker で行う。

## 必要なもの

- Docker Desktop（Docker Compose v2 を含む）
- make（macOS は標準で入っている。Windows は WSL2 上で作業する）

PHP / Composer / Node.js をホストに入れる必要はない。すべてコンテナの中で動かす。

## バージョン方針

LTS があるものは LTS、無いものは最新の安定版を使う。全員が同じ環境になるよう `latest` タグは使わず、番号で固定する。

| 対象 | バージョン | 区分 | 固定している場所 |
|---|---|---|---|
| Laravel | 13 | 最新メジャー | `composer.json` |
| PHP | 8.6 | 最新の安定版（PHP に LTS は無い） | `docker/php/Dockerfile` |
| Node.js | 26 | LTS | `compose.yaml` |
| PostgreSQL | 19 | 最新メジャー（LTS は無い） | `compose.yaml` |
| nginx | 1.30 | stable 系列 | `compose.yaml` |
| Composer | 2 | 最新の 2.x | `docker/php/Dockerfile` |

バージョンを上げるときは上記の場所の番号を書き換えて `make build && make up` を実行する。パッチバージョンは `make build` で最新に追従する。

## 初回セットアップ

```bash
git clone https://github.com/yokose1991/TsuriCast.git
cd TsuriCast
make setup
```

`make setup` は、イメージのビルド、コンテナの起動、`composer install`、`.env` の作成と `APP_KEY` の生成、マイグレーションを順に行う。何度実行しても安全。

終わったら http://localhost:8082 を開く。

`composer install` の途中で `Could not delete ...` のようなエラーで止まった場合は、もう一度 `make setup` を実行すれば続きから進む。古い Docker Desktop（ファイル共有が gRPC FUSE のもの）で起きやすいので、Docker Desktop を最新にしてファイル共有を VirtioFS にしておくとよい。

### DB 接続

`.env` の DB 設定は次の値にする（PostgreSQL コンテナ向け）。

```dotenv
DB_CONNECTION=pgsql
DB_HOST=db
DB_PORT=5432
DB_DATABASE=tsuricast
DB_USERNAME=tsuricast
DB_PASSWORD=secret
```

## 2 回目以降

```bash
make up     # 起動
make down   # 停止（DB のデータは残る）
```

他の人の変更を取り込んだあとは、内容に応じて次を実行する。

| 変わったもの | 実行するコマンド |
|---|---|
| `composer.json` / `composer.lock` | `docker compose exec app composer install` |
| マイグレーション | `make migrate` |
| `package.json` | `docker compose restart node` |
| `docker/` 配下・`compose.yaml` | `make build && make up` |

## コンテナ構成

| サービス | 役割 | ホスト側のポート |
|---|---|---|
| `web` | nginx | 8082 |
| `app` | PHP-FPM（artisan / composer はここで実行） | なし |
| `db` | PostgreSQL | 5434 |
| `node` | Vite 開発サーバー（CSS / JS の即時反映） | 5174 |

ポートが他と重なる場合は、`.env` に `APP_PORT` / `FORWARD_DB_PORT` / `VITE_PORT` を書くと変更できる。

## よく使うコマンド

| コマンド | 内容 |
|---|---|
| `make up` / `make down` | 起動 / 停止 |
| `make shell` | `app` コンテナに入る |
| `make migrate` | マイグレーション |
| `make fresh` | DB を作り直して seeder を投入 |
| `make test` | テスト（`make test TESTS=tests/Feature/ExampleTest.php` で絞り込み） |
| `make lint` / `make format` | Pint でコードスタイルを確認 / 整形 |
| `make logs` | 全コンテナのログを表示 |
| `docker compose down -v` | DB のデータごと完全に消す（次回は `make setup` から） |

artisan や composer を直接使うときは `docker compose exec app php artisan ...` のように `app` コンテナの中で実行する。

## Linux で開発する場合

ホストのユーザーとコンテナ内のユーザーの ID を合わせるため、ビルド前に `.env` へ次を追記する（値は `id -u` と `id -g` の結果）。macOS / Windows では不要。

```dotenv
WWWUSER=1000
WWWGROUP=1000
```
