<template>
  <div class="home">
    <section class="hero">
      <div class="hero-content">
        <h1>发现美食，分享体验</h1>
        <p>真实用户评价，助你找到心仪的餐厅</p>
        <router-link to="/restaurant-list" class="hero-btn">开始探索</router-link>
      </div>
    </section>
    <section class="features page-container">
      <h2 class="section-title text-center">为什么选择我们？</h2>
      <div class="feature-grid">
        <div class="feature-card card">
          <span class="feature-icon">⭐</span>
          <h3>四维评分</h3>
          <p>口味、环境、服务、性价比全方位评价</p>
        </div>
        <div class="feature-card card">
          <span class="feature-icon">📝</span>
          <h3>真实评价</h3>
          <p>用户真实体验，图文并茂详细分享</p>
        </div>
        <div class="feature-card card">
          <span class="feature-icon">🔍</span>
          <h3>便捷筛选</h3>
          <p>按菜系、区域、评分快速找到心仪餐厅</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
</script>

<style scoped>
.hero {
  background: linear-gradient(135deg, #409EFF 0%, #337ecc 100%);
  color: #fff;
  padding: 80px 20px;
  text-align: center;
}
.hero-content h1 {
  font-size: 36px;
  margin-bottom: 12px;
}
.hero-content p {
  font-size: 16px;
  opacity: 0.9;
  margin-bottom: 24px;
}
.hero-btn {
  display: inline-block;
  padding: 12px 32px;
  background: #fff;
  color: var(--primary-color);
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  text-decoration: none;
  transition: transform 0.2s;
}
.hero-btn:hover { transform: translateY(-2px); }
.features { padding-top: 40px; padding-bottom: 40px; }
.feature-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-top: 24px;
}
.feature-card {
  text-align: center;
  padding: 32px 20px;
}
.feature-icon { font-size: 40px; display: block; margin-bottom: 12px; }
.feature-card h3 { font-size: 18px; margin-bottom: 8px; }
.feature-card p { font-size: 14px; color: var(--text-secondary); }
@media (max-width: 768px) {
  .hero { padding: 60px 16px; }
  .hero-content h1 { font-size: 28px; }
  .feature-grid { grid-template-columns: 1fr; }
}
</style>
