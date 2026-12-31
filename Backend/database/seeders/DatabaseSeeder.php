<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            PlanecUsersSeeder::class,
            PlanecCatalogSeeder::class,
            PlanecSolutionsSeeder::class,
            PlanecAboutSeeder::class,
        ]);
    }
}
