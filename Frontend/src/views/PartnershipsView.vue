<template>
  <div class="partnerships-page">
    <div class="page-container">
      <!-- Header Banner with Official PLANEC Links -->
      <div class="page-header">
        <span class="header-badge">Authorized Channels &amp; Technology Partners</span>
        <h1 class="header-title">PLANEC Co., Ltd Partnerships</h1>
        <p class="header-desc">
          Official network of certified installers, distributors, and systems integrators in Cambodia.
        </p>

        <!-- Official Social & Location Badges -->
        <div class="header-social-strip">
          <a
            href="https://www.facebook.com/profile.php?id=100076064239287"
            target="_blank"
            rel="noopener noreferrer"
            class="social-pill pill-facebook"
          >
            <span>Facebook Page</span>
          </a>
          <a
            href="https://t.me/+DfRMhXqbLeY4ZmE9"
            target="_blank"
            rel="noopener noreferrer"
            class="social-pill pill-telegram"
          >
            <span>Telegram (Reseller)</span>
          </a>
          <a
            href="https://t.me/+YTObFOSIdHdlMDU1"
            target="_blank"
            rel="noopener noreferrer"
            class="social-pill pill-telegram"
          >
            <span>Telegram (End User)</span>
          </a>
          <a
            href="https://maps.app.goo.gl/8JHJ7WzVJsBsHdNs5"
            target="_blank"
            rel="noopener noreferrer"
            class="social-pill pill-maps"
          >
            <span>#B28, Chamkadong, Dangkao</span>
          </a>
        </div>
      </div>

      <!-- Controls & Staff Upload Trigger -->
      <div class="controls-bar">
        <div class="search-box">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search partners by brand or country..."
            class="search-input"
          />
        </div>

        <button class="btn-primary" @click="handleOpenCreate">
          + Add Partner &amp; Upload Logo
        </button>
      </div>

      <!-- Partner Cards Grid with object-fit: contain & default placeholder -->
      <div class="partners-grid">
        <div v-for="partner in filteredPartners" :key="partner.id" class="partner-card">
          <!-- Logo Display Area with object-fit: contain -->
          <div class="logo-box">
            <img
              v-if="partner.logo"
              :src="partner.logo"
              :alt="`${partner.name} logo`"
              class="partner-logo"
              loading="lazy"
            />
            <!-- Fallback Default Placeholder -->
            <div v-else class="placeholder-box">
              <div class="placeholder-avatar">{{ partner.name[0] }}</div>
              <div class="placeholder-text">
                <strong>{{ partner.name }}</strong>
                <span>Official Partner</span>
              </div>
            </div>
          </div>

          <!-- Card Details -->
          <div class="card-body">
            <div class="card-meta">
              <span class="badge">{{ partner.badge }}</span>
              <span class="country">{{ partner.country }}</span>
            </div>

            <h3 class="partner-name">{{ partner.name }}</h3>
            <p class="partner-tagline">{{ partner.tagline }}</p>
          </div>

          <!-- Card Footer Actions -->
          <div class="card-footer">
            <a
              v-if="partner.website"
              :href="partner.website"
              target="_blank"
              rel="noopener noreferrer"
              class="link-website"
            >
              Visit Website &rarr;
            </a>
            <span v-else class="verified-label">✓ Certified Channel</span>

            <button class="btn-edit-logo" @click="handleOpenEdit(partner)">
              {{ partner.logo ? 'Edit Logo' : 'Upload Logo' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Partner Logo Upload & Management Modal -->
    <PartnerLogoUpload
      :is-open="isModalOpen"
      :is-create-mode="isCreateMode"
      :partner="selectedPartner"
      @close="isModalOpen = false"
      @save="handleSavePartner"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import PartnerLogoUpload from '../components/PartnerLogoUpload.vue';

const searchQuery = ref('');
const isModalOpen = ref(false);
const isCreateMode = ref(false);
const selectedPartner = ref(null);

const partners = ref([
  {
    id: 'p-1',
    name: 'Nexans',
    tagline: 'Global manufacturer of advanced copper and optical fiber cabling',
    country: 'France / Europe',
    badge: 'Authorized Distributor',
    logo: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=400&q=80',
    website: 'https://www.nexans.com',
  },
  {
    id: 'p-2',
    name: 'Siemon',
    tagline: 'High-performance structured network cabling and data center racks',
    country: 'USA',
    badge: 'Authorized Integrator',
    logo: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=400&q=80',
    website: 'https://www.siemon.com',
  },
  {
    id: 'p-3',
    name: 'LINK',
    tagline: 'Leading American structured cabling and connectivity brand',
    country: 'USA / Thailand',
    badge: 'Authorized Channel Partner',
    logo: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
    website: 'https://www.interlink.co.th',
  },
  {
    id: 'p-4',
    name: 'Softing / LinkXpert',
    tagline: 'German professional cable qualification, speed & PoE testers',
    country: 'Germany',
    badge: 'Exclusive Tester Partner',
    logo: '', // Verifies fallback placeholder functionality
    website: 'https://itnetworks.softing.com',
  },
]);

const filteredPartners = computed(() => {
  if (!searchQuery.value.trim()) return partners.value;
  const q = searchQuery.value.toLowerCase();
  return partners.value.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.tagline.toLowerCase().includes(q) ||
      p.country.toLowerCase().includes(q)
  );
});

function handleOpenCreate() {
  selectedPartner.value = null;
  isCreateMode.value = true;
  isModalOpen.value = true;
}

function handleOpenEdit(partner) {
  selectedPartner.value = partner;
  isCreateMode.value = false;
  isModalOpen.value = true;
}

function handleSavePartner(data) {
  if (isCreateMode.value) {
    partners.value.push({
      id: data.id,
      name: data.name,
      tagline: data.tagline,
      country: data.country,
      badge: data.badge,
      logo: data.logo,
      website: data.website,
    });
  } else {
    const idx = partners.value.findIndex((p) => p.id === data.id);
    if (idx !== -1) {
      partners.value[idx] = {
        ...partners.value[idx],
        ...data,
      };
    }
  }
}
</script>

<style scoped>
.partnerships-page {
  min-height: 100vh;
  background-color: #f8fafc;
  padding: 2.5rem 1rem;
}

.page-container {
  max-width: 80rem;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.page-header {
  text-align: center;
  max-width: 46rem;
  margin: 0 auto;
}

.header-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 800;
  color: #92400e;
  background-color: #fef3c7;
  border: 1px solid #fde68a;
  border-radius: 9999px;
  text-transform: uppercase;
}

.header-title {
  font-size: 2.25rem;
  font-weight: 900;
  color: #0b2a4a;
  margin: 0.5rem 0;
}

.header-desc {
  font-size: 0.875rem;
  color: #475569;
}

.header-social-strip {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 1rem;
}

.social-pill {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.35rem 0.85rem;
  border-radius: 9999px;
  text-decoration: none;
  color: #ffffff;
}

.pill-facebook {
  background-color: #2563eb;
}

.pill-telegram {
  background-color: #229ed9;
}

.pill-maps {
  background-color: #0b2a4a;
  color: #f59e0b;
}

.controls-bar {
  background: #ffffff;
  padding: 1rem 1.25rem;
  border-radius: 1rem;
  border: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-input {
  padding: 0.5rem 1rem;
  font-size: 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.75rem;
  width: 18rem;
}

.btn-primary {
  padding: 0.5rem 1rem;
  font-size: 0.75rem;
  font-weight: 800;
  background-color: #f59e0b;
  color: #0f172a;
  border: none;
  border-radius: 0.75rem;
  cursor: pointer;
}

.partners-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
  gap: 1.5rem;
}

.partner-card {
  background: #ffffff;
  border-radius: 1rem;
  border: 1px solid #e2e8f0;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: all 0.2s ease;
}

.partner-card:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}

.logo-box {
  height: 5rem;
  background-color: #f8fafc;
  border: 1px solid #f1f5f9;
  border-radius: 0.75rem;
  padding: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  margin-bottom: 0.75rem;
}

.partner-logo {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.placeholder-box {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.placeholder-avatar {
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 0.5rem;
  background-color: #0b2a4a;
  color: #f59e0b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 900;
}

.placeholder-text {
  font-size: 0.75rem;
  color: #64748b;
  display: flex;
  flex-direction: column;
}

.card-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.6875rem;
  margin-bottom: 0.35rem;
}

.badge {
  background-color: #ecfdf5;
  color: #065f46;
  padding: 0.15rem 0.5rem;
  border-radius: 0.25rem;
  font-weight: 700;
}

.country {
  color: #94a3b8;
}

.partner-name {
  font-size: 1rem;
  font-weight: 800;
  color: #0b2a4a;
  margin: 0;
}

.partner-tagline {
  font-size: 0.75rem;
  color: #64748b;
  margin-top: 0.25rem;
}

.card-footer {
  margin-top: 1rem;
  padding-top: 0.75rem;
  border-top: 1px solid #f1f5f9;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.6875rem;
}

.link-website {
  color: #0b2a4a;
  font-weight: 700;
  text-decoration: none;
}

.verified-label {
  color: #059669;
  font-weight: 600;
}

.btn-edit-logo {
  padding: 0.3rem 0.65rem;
  font-size: 0.6875rem;
  font-weight: 700;
  border: 1px solid #cbd5e1;
  background-color: #f8fafc;
  border-radius: 0.5rem;
  cursor: pointer;
}
</style>
