<?php

defined('ABSPATH') || exit;

// Verify the issuer before sending the approved credential to its API.
return static function ($key, $origin, $company): array {
    $public = [
        '' => 'https://api.jotform.com',
        'https://eu.jotform.com' => 'https://eu-api.jotform.com',
        'https://hipaa.jotform.com' => 'https://hipaa-api.jotform.com',
    ];
    if (
        !is_string($key) || !preg_match('/^[a-zA-Z0-9_-]{16,256}$/D', $key)
        || !is_string($company) || !is_string($origin)
    ) {
        throw new \RuntimeException('Invalid Jotform authorization.');
    }
    if ($company === '') {
        if (!isset($public[$origin])) {
            throw new \RuntimeException('Unexpected Jotform sign-in domain.');
        }
        $api = $public[$origin];
    } else {
        if (!preg_match('/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/iD', $company)) {
            throw new \RuntimeException('Invalid Jotform Enterprise subdomain.');
        }
        $url = add_query_arg('slug', rawurlencode($company), 'https://api.jotform.com/enterprise/company-domain');
        $lookup = wp_safe_remote_get($url, ['redirection' => 0, 'timeout' => 15]);
        $record = json_decode(wp_remote_retrieve_body($lookup), true);
        $host = $record['content']['domain'] ?? '';
        if (
            wp_remote_retrieve_response_code($lookup) !== 200 || !is_string($host)
            || !preg_match('/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/iD', $host)
            || $origin !== 'https://' . strtolower($host)
        ) {
            throw new \RuntimeException('Could not verify the Jotform Enterprise domain.');
        }
        $api = $origin . '/API';
    }
    $response = wp_safe_remote_get($api . '/user', [
        'headers' => ['APIKEY' => $key], 'redirection' => 0, 'timeout' => 20,
    ]);
    $payload = json_decode(wp_remote_retrieve_body($response), true);
    $username = $payload['content']['username'] ?? '';
    if (
        wp_remote_retrieve_response_code($response) !== 200 || (int) ($payload['responseCode'] ?? 0) !== 200
        || !is_string($username) || $username === ''
    ) {
        throw new \RuntimeException('Could not verify your Jotform account. Please sign in again.');
    }
    return ['key' => $key, 'site' => $origin ?: 'https://www.jotform.com', 'api' => $api, 'username' => $username];
};
