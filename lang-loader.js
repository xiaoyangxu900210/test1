// 语言加载器模块
class LangLoader {
    constructor() {
        this.translations = {};
        this.currentLang = 'zh';
        this.languageChangeCallbacks = [];
    }

    // 异步加载语言文件
    async loadLanguages() {
        try {
            // 加载中文翻译
            const zhResponse = await fetch('zh.json');
            const zhTranslations = await zhResponse.json();

            // 加载英文翻译
            const enResponse = await fetch('en.json');
            const enTranslations = await enResponse.json();

            // 存储翻译
            this.translations = {
                'zh': zhTranslations,
                'en': enTranslations
            };

            return true;
        } catch (error) {
            console.error('Failed to load language files:', error);
            return false;
        }
    }

    // 切换语言
    switchLanguage(lang) {
        if (!this.translations[lang]) {
            console.error(`No translations found for language: ${lang}`);
            return false;
        }

        this.currentLang = lang;

        // 更新所有带有data-i18n属性的元素
        const elements = document.querySelectorAll('[data-i18n]');
        elements.forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (this.translations[lang][key]) {
                element.textContent = this.translations[lang][key];
            }
        });

        // 更新所有带有data-i18n-placeholder属性的元素
        const placeholderElements = document.querySelectorAll('[data-i18n-placeholder]');
        placeholderElements.forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            if (this.translations[lang][key]) {
                element.placeholder = this.translations[lang][key];
            }
        });

        // 更新图表标题和标签
        if (window.updateChartLabels) {
            window.updateChartLabels(this.translations[lang]);
        }

        // 触发语言切换回调
        this.triggerLanguageChangeCallbacks();

        return true;
    }

    // 获取当前语言的翻译
    t(key) {
        return this.translations[this.currentLang][key] || key;
    }

    // 获取当前语言
    getCurrentLang() {
        return this.currentLang;
    }

    // 注册语言切换回调
    onLanguageChange(callback) {
        if (typeof callback === 'function') {
            this.languageChangeCallbacks.push(callback);
        }
    }

    // 触发语言切换回调
    triggerLanguageChangeCallbacks() {
        this.languageChangeCallbacks.forEach(callback => {
            callback(this.currentLang, this.translations[this.currentLang]);
        });
    }
}

// 创建单例实例
const langLoader = new LangLoader();

export default langLoader;