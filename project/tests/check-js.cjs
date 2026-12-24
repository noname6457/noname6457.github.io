/* Изолированные проверки логики JavaScript без отправки реальных заявок. */
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

class Element {
    constructor() {
        this.events = {};
        this.attributes = {};
        this.classes = new Set();
        this.classList = {
            add: (value) => this.classes.add(value),
            remove: (value) => this.classes.delete(value),
            toggle: (value) => {
                if (this.classes.has(value)) {
                    this.classes.delete(value);
                    return false;
                }
                this.classes.add(value);
                return true;
            }
        };
        this.value = "";
        this.textContent = "";
        this.disabled = false;
        this.hidden = false;
        this.open = false;
        this.dataset = {};
    }

    setAttribute(name, value) { this.attributes[name] = value; }
    addEventListener(name, callback) { this.events[name] = callback; }
    async trigger(name, event = {}) { await this.events[name](event); }
}

(async function () {
    const menuButton = new Element();
    const menu = new Element();
    const dropdown = new Element();
    const dropdownButton = new Element();
    dropdown.querySelector = () => dropdownButton;
    const reviews = [new Element(), new Element(), new Element()];
    const currentLabel = new Element();
    const totalLabel = new Element();
    const prev = new Element();
    const next = new Element();
    const faq = [new Element(), new Element()];
    const form = new Element();
    const status = new Element();
    const submit = new Element();
    const message = new Element();
    const tariff = new Element();
    const media = new Element();
    media.matches = false;
    tariff.dataset.tariff = "Бизнес";
    form.querySelector = () => submit;
    form.reportValidity = () => true;
    form.reset = () => { message.value = ""; };

    const document = new Element();
    const single = {
        ".menu-toggle": menuButton
    };
    const multiple = {
        ".dropdown": [dropdown],
        ".review-slide": reviews,
        ".faq-list details": faq,
        "[data-tariff]": [tariff]
    };
    const ids = {
        "main-menu": menu,
        "review-current": currentLabel,
        "review-total": totalLabel,
        "review-prev": prev,
        "review-next": next,
        "contact-form": form,
        "form-status": status,
        "message": message
    };
    document.querySelector = (selector) => single[selector];
    document.querySelectorAll = (selector) => multiple[selector];
    document.getElementById = (id) => ids[id];

    let responseOk = true;
    let sent = 0;
    const ctx = vm.createContext({
        document,
        window: {matchMedia: () => media},
        FORM_ENDPOINT: "https://formcarry.com/s/test-only",
        FormData: class {},
        fetch: async (url, options) => {
            sent += 1;
            assert.equal(url, "https://formcarry.com/s/test-only");
            assert.equal(options.method, "POST");
            return {ok: responseOk, json: async () => ({code: 200})};
        }
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname, "../js/main.js"), "utf8"), ctx);

    await menuButton.trigger("click");
    assert.equal(menu.classes.has("open"), true);
    assert.equal(menuButton.attributes["aria-expanded"], "true");
    await dropdownButton.trigger("click");
    assert.equal(dropdown.classes.has("expanded"), true);
    await document.trigger("keydown", {key: "Escape"});
    assert.equal(menu.classes.has("open"), false);
    assert.equal(dropdown.classes.has("expanded"), false);

    await next.trigger("click");
    assert.equal(currentLabel.textContent, "02");
    assert.equal(reviews[1].hidden, false);
    await prev.trigger("click");
    await prev.trigger("click");
    assert.equal(currentLabel.textContent, "03");
    assert.equal(reviews[2].hidden, false);
    assert.equal(totalLabel.textContent, "03");

    faq[0].open = true;
    faq[1].open = true;
    await faq[1].trigger("toggle");
    assert.equal(faq[0].open, false);
    assert.equal(faq[1].open, true);

    await tariff.trigger("click");
    assert.equal(message.value, "Интересует тариф: Бизнес.");
    const event = {preventDefault() {}};
    await form.trigger("submit", event);
    assert.equal(sent, 1);
    assert.equal(status.className, "form-status success");
    assert.equal(message.value, "");
    assert.equal(submit.disabled, false);

    message.value = "Проверка обработки ошибки";
    responseOk = false;
    await form.trigger("submit", event);
    assert.equal(status.className, "form-status error");
    assert.equal(message.value, "Проверка обработки ошибки");
    assert.equal(submit.disabled, false);
    console.log("OK: меню, подменю, слайдер, FAQ, выбор тарифа, успешная и ошибочная отправка.");
}()).catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
