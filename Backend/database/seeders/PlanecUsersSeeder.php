<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class PlanecUsersSeeder extends Seeder
{
    /**
     * Seeds PLANEC corporate Administrator, Staff, and Customer accounts
     * with their official positions, hashed passwords, and Telegram numbers.
     */
    public function run(): void
    {
        $accounts = [
            [
                'name' => 'Sunly.Sieng',
                'email' => 'sunly.sieng@planec.com.kh',
                'role' => 'admin',
                'position' => 'CEO',
                'password' => 'sunly.sieng@planec123',
                'phone' => '+855 16 400 330',
                'telegram_phone' => '+855 16 400 330',
                'company' => 'PLANEC CO., LTD',
                'address' => '#B28, Chamkadong, Dangkao, Phnom Penh',
                'is_reseller' => false,
            ],
            [
                'name' => 'Chhayleang.Iv',
                'email' => 'chhayleang.iv@planec.com.kh',
                'role' => 'sales',
                'position' => 'Product Manager',
                'password' => 'chhayleang.iv@planec123',
                'phone' => '+855 10 602 278',
                'telegram_phone' => '+855 10 602 278',
                'company' => 'PLANEC CO., LTD',
                'address' => '#B28, Chamkadong, Dangkao, Phnom Penh',
                'is_reseller' => false,
            ],
            [
                'name' => 'Sona.Sing',
                'email' => 'accountant@planec.com.kh',
                'role' => 'accountant',
                'position' => 'Accountant',
                'password' => 'accountant@planec123',
                'phone' => '+855 11 585 478',
                'telegram_phone' => '+855 11 585 478',
                'company' => 'PLANEC CO., LTD',
                'address' => '#B28, Chamkadong, Dangkao, Phnom Penh',
                'is_reseller' => false,
            ],
            [
                'name' => 'Sophorn.Keam',
                'email' => 'sales1@planec.com.kh',
                'role' => 'sales',
                'position' => 'Sales Partner',
                'password' => 'sales1@planec123',
                'phone' => '+855 87 323 888',
                'telegram_phone' => '+855 87 323 888',
                'company' => 'PLANEC CO., LTD',
                'address' => '#B28, Chamkadong, Dangkao, Phnom Penh',
                'is_reseller' => false,
            ],
            [
                'name' => 'Vakhim.Krean',
                'email' => 'sales2@planec.com.kh',
                'role' => 'sales',
                'position' => 'Sales supporter',
                'password' => 'sales2@planec123',
                'phone' => '+855 68 311 918',
                'telegram_phone' => '+855 68 311 918',
                'company' => 'PLANEC CO., LTD',
                'address' => '#B28, Chamkadong, Dangkao, Phnom Penh',
                'is_reseller' => false,
            ],
            [
                'name' => 'Vakhim Krean',
                'email' => 'kreanvakhim34@gmail.com',
                'role' => 'customer',
                'position' => null,
                'password' => 'vakhim123',
                'phone' => '+855 96 699 9078',
                'telegram_phone' => '+855 96 699 9078',
                'company' => '',
                'address' => 'Phnom Penh, Cambodia',
                'is_reseller' => false,
            ],
        ];

        foreach ($accounts as $acct) {
            User::updateOrCreate(
                ['email' => strtolower($acct['email'])],
                [
                    'name' => $acct['name'],
                    'role' => $acct['role'],
                    'position' => $acct['position'],
                    'password' => Hash::make($acct['password']),
                    'phone' => $acct['phone'],
                    'telegram_phone' => $acct['telegram_phone'],
                    'company' => $acct['company'],
                    'address' => $acct['address'],
                    'is_reseller' => $acct['is_reseller'],
                    'email_verified_at' => now(),
                ]
            );
        }
    }
}
