# PHP は LTS が無いので「最新の安定版」をマイナー番号で固定する（パッチは再ビルドで追従）
FROM php:8.6-fpm

# Linux ホストでは bind mount の所有者をホストのユーザーに合わせる必要がある
# （macOS / Windows の Docker Desktop では既定値のままでよい）
ARG WWWUSER=1000
ARG WWWGROUP=1000

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        git \
        unzip \
        libicu-dev \
        libonig-dev \
        libpq-dev \
        libzip-dev \
    && docker-php-ext-install -j"$(nproc)" \
        bcmath \
        intl \
        mbstring \
        pcntl \
        pdo_pgsql \
        zip \
    && rm -rf /var/lib/apt/lists/*

# bind mount したリポジトリは所有者がコンテナ内ユーザーと異なって見えるため、
# Composer が内部で呼ぶ git に信頼済みディレクトリとして登録する
RUN git config --system --add safe.directory /var/www/html

# 開発用の php.ini（エラー表示あり）
RUN cp "$PHP_INI_DIR/php.ini-development" "$PHP_INI_DIR/php.ini"

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# www-data をホストの UID/GID に合わせ、ホームディレクトリを書き込み可能にする
RUN groupmod -o -g "$WWWGROUP" www-data \
    && usermod -o -u "$WWWUSER" -g www-data www-data \
    && chown www-data:www-data /var/www

ENV COMPOSER_HOME=/var/www/.composer

USER www-data

WORKDIR /var/www/html
