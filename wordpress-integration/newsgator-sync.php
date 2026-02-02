<?php
/**
 * Plugin Name: NewsGator Sync
 * Plugin URI: https://newsgator.com
 * Description: Automatically sync articles from NewsGator API to WordPress
 * Version: 1.0.0
 * Author: NewsGator
 * License: GPL v2 or later
 */

if (!defined('ABSPATH')) {
    exit;
}

class NewsGator_Sync {
    private $api_url;
    private $sync_interval = 900; // 15 minutes

    public function __construct() {
        $this->api_url = get_option('newsgator_api_url', 'http://localhost:3001/api');
        
        // Add admin menu
        add_action('admin_menu', array($this, 'add_admin_menu'));
        add_action('admin_init', array($this, 'register_settings'));
        
        // Schedule sync
        add_action('newsgator_sync_articles', array($this, 'sync_articles'));
        
        // Activate/deactivate hooks
        register_activation_hook(__FILE__, array($this, 'activate'));
        register_deactivation_hook(__FILE__, array($this, 'deactivate'));
    }

    public function activate() {
        if (!wp_next_scheduled('newsgator_sync_articles')) {
            wp_schedule_event(time(), 'every_15_minutes', 'newsgator_sync_articles');
        }
    }

    public function deactivate() {
        wp_clear_scheduled_hook('newsgator_sync_articles');
    }

    public function add_admin_menu() {
        add_menu_page(
            'NewsGator Sync',
            'NewsGator',
            'manage_options',
            'newsgator-sync',
            array($this, 'admin_page'),
            'dashicons-rss',
            30
        );
    }

    public function register_settings() {
        register_setting('newsgator_settings', 'newsgator_api_url');
        register_setting('newsgator_settings', 'newsgator_auto_publish');
        register_setting('newsgator_settings', 'newsgator_default_category');
        register_setting('newsgator_settings', 'newsgator_sync_images');
    }

    public function admin_page() {
        ?>
        <div class="wrap">
            <h1>NewsGator Sync Settings</h1>
            
            <form method="post" action="options.php">
                <?php settings_fields('newsgator_settings'); ?>
                
                <table class="form-table">
                    <tr>
                        <th scope="row">API URL</th>
                        <td>
                            <input type="text" name="newsgator_api_url" 
                                   value="<?php echo esc_attr(get_option('newsgator_api_url', 'http://localhost:3001/api')); ?>" 
                                   class="regular-text" />
                            <p class="description">Your NewsGator API endpoint</p>
                        </td>
                    </tr>
                    
                    <tr>
                        <th scope="row">Auto Publish</th>
                        <td>
                            <label>
                                <input type="checkbox" name="newsgator_auto_publish" 
                                       value="1" <?php checked(get_option('newsgator_auto_publish'), 1); ?> />
                                Automatically publish synced articles
                            </label>
                        </td>
                    </tr>
                    
                    <tr>
                        <th scope="row">Sync Images</th>
                        <td>
                            <label>
                                <input type="checkbox" name="newsgator_sync_images" 
                                       value="1" <?php checked(get_option('newsgator_sync_images', 1), 1); ?> />
                                Download and attach featured images
                            </label>
                        </td>
                    </tr>
                    
                    <tr>
                        <th scope="row">Default Category</th>
                        <td>
                            <?php
                            wp_dropdown_categories(array(
                                'name' => 'newsgator_default_category',
                                'selected' => get_option('newsgator_default_category'),
                                'show_option_none' => 'Select Category',
                                'option_none_value' => '0'
                            ));
                            ?>
                        </td>
                    </tr>
                </table>
                
                <?php submit_button(); ?>
            </form>
            
            <hr>
            
            <h2>Manual Sync</h2>
            <p>
                <button type="button" class="button button-primary" onclick="newsGatorManualSync()">
                    Sync Now
                </button>
                <span id="sync-status"></span>
            </p>
            
            <h2>Sync Statistics</h2>
            <?php $this->display_stats(); ?>
        </div>
        
        <script>
        function newsGatorManualSync() {
            const status = document.getElementById('sync-status');
            status.innerHTML = 'Syncing...';
            
            fetch('<?php echo admin_url('admin-ajax.php'); ?>', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: 'action=newsgator_manual_sync'
            })
            .then(response => response.json())
            .then(data => {
                status.innerHTML = data.message;
                setTimeout(() => location.reload(), 2000);
            })
            .catch(error => {
                status.innerHTML = 'Error: ' + error.message;
            });
        }
        </script>
        <?php
    }

    public function sync_articles() {
        $api_url = get_option('newsgator_api_url', 'http://localhost:3001/api');
        $auto_publish = get_option('newsgator_auto_publish', 0);
        $sync_images = get_option('newsgator_sync_images', 1);
        
        // Fetch articles from NewsGator API
        $response = wp_remote_get($api_url . '/articles?limit=50');
        
        if (is_wp_error($response)) {
            error_log('NewsGator Sync Error: ' . $response->get_error_message());
            return;
        }
        
        $body = wp_remote_retrieve_body($response);
        $data = json_decode($body, true);
        
        if (!isset($data['articles'])) {
            return;
        }
        
        $synced = 0;
        $skipped = 0;
        
        foreach ($data['articles'] as $article) {
            // Check if article already exists
            $existing = get_posts(array(
                'post_type' => 'post',
                'meta_key' => 'newsgator_slug',
                'meta_value' => $article['slug'],
                'posts_per_page' => 1
            ));
            
            if (!empty($existing)) {
                $skipped++;
                continue;
            }
            
            // Create WordPress post
            $post_data = array(
                'post_title' => $article['title'],
                'post_content' => $article['content'],
                'post_excerpt' => $article['excerpt'],
                'post_status' => $auto_publish ? 'publish' : 'draft',
                'post_author' => 1,
                'post_date' => date('Y-m-d H:i:s', strtotime($article['publishedAt'])),
            );
            
            // Map category
            $category = $this->get_or_create_category($article['category']);
            if ($category) {
                $post_data['post_category'] = array($category);
            }
            
            $post_id = wp_insert_post($post_data);
            
            if ($post_id) {
                // Add meta data
                update_post_meta($post_id, 'newsgator_slug', $article['slug']);
                update_post_meta($post_id, 'newsgator_source', $article['source']['name']);
                update_post_meta($post_id, 'newsgator_trust_score', $article['trustScore']);
                update_post_meta($post_id, 'newsgator_author', $article['author']);
                
                // Add tags
                if (!empty($article['tags'])) {
                    wp_set_post_tags($post_id, $article['tags']);
                }
                
                // Download and set featured image
                if ($sync_images && !empty($article['featuredImage']['url'])) {
                    $this->set_featured_image($post_id, $article['featuredImage']['url'], $article['title']);
                }
                
                $synced++;
            }
        }
        
        // Update stats
        update_option('newsgator_last_sync', current_time('mysql'));
        update_option('newsgator_last_sync_count', $synced);
        update_option('newsgator_last_sync_skipped', $skipped);
    }

    private function get_or_create_category($category_name) {
        $category = get_term_by('name', $category_name, 'category');
        
        if ($category) {
            return $category->term_id;
        }
        
        $result = wp_insert_term($category_name, 'category');
        
        if (is_wp_error($result)) {
            return get_option('newsgator_default_category', 1);
        }
        
        return $result['term_id'];
    }

    private function set_featured_image($post_id, $image_url, $title) {
        require_once(ABSPATH . 'wp-admin/includes/media.php');
        require_once(ABSPATH . 'wp-admin/includes/file.php');
        require_once(ABSPATH . 'wp-admin/includes/image.php');
        
        $image_id = media_sideload_image($image_url, $post_id, $title, 'id');
        
        if (!is_wp_error($image_id)) {
            set_post_thumbnail($post_id, $image_id);
        }
    }

    private function display_stats() {
        $last_sync = get_option('newsgator_last_sync', 'Never');
        $last_count = get_option('newsgator_last_sync_count', 0);
        $last_skipped = get_option('newsgator_last_sync_skipped', 0);
        
        ?>
        <table class="widefat">
            <tr>
                <th>Last Sync</th>
                <td><?php echo esc_html($last_sync); ?></td>
            </tr>
            <tr>
                <th>Articles Synced</th>
                <td><?php echo esc_html($last_count); ?></td>
            </tr>
            <tr>
                <th>Articles Skipped</th>
                <td><?php echo esc_html($last_skipped); ?></td>
            </tr>
        </table>
        <?php
    }
}

// Initialize plugin
new NewsGator_Sync();

// Add custom cron schedule
add_filter('cron_schedules', function($schedules) {
    $schedules['every_15_minutes'] = array(
        'interval' => 900,
        'display' => __('Every 15 Minutes')
    );
    return $schedules;
});

// AJAX handler for manual sync
add_action('wp_ajax_newsgator_manual_sync', function() {
    $sync = new NewsGator_Sync();
    $sync->sync_articles();
    
    wp_send_json_success(array(
        'message' => 'Sync completed successfully!'
    ));
});
