<?php

namespace App\Providers;

use App\Models\Post;
use App\Models\Session;
use App\Policies\PostPolicy;
use App\Policies\SessionPolicy;
use App\Services\AdminReportService;
use App\Services\AuthService;
use App\Services\FeedbackService;
use App\Services\JobApplicationService;
use App\Services\MentorApplicationService;
use App\Services\PostService;
use App\Services\ProfileService;
use App\Services\SessionService;
use App\Services\SlotService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(AuthService::class);
        $this->app->singleton(SlotService::class);
        $this->app->singleton(SessionService::class);
        $this->app->singleton(PostService::class);
        $this->app->singleton(MentorApplicationService::class);
        $this->app->singleton(FeedbackService::class);
        $this->app->singleton(JobApplicationService::class);
        $this->app->singleton(ProfileService::class);
        $this->app->singleton(AdminReportService::class);
    }

    public function boot(): void
    {
        Model::preventLazyLoading(! $this->app->isProduction());

        Gate::policy(Post::class, PostPolicy::class);
        Gate::policy(Session::class, SessionPolicy::class);
    }
}
