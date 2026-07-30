const { Builder, By, until } = require("selenium-webdriver");
const assert = require("assert"); 

describe("Selenium Test Suite", function() {
    let driver;

    before(async function() {
        driver = await new Builder().forBrowser("chrome").build();
    });

    it("should access Google Homepage successfully", async function() {
        await driver.get("https://google.com");

        const title = await driver.getTitle();
        assert.ok(title.includes("Google"), "Tiêu đề không chứa chữ Google");

        const searchBox = await driver.wait(until.elementLocated(By.name("q")), 15000);
        
        const isDisplayed = await searchBox.isDisplayed();
        assert.strictEqual(isDisplayed, true, "Ô tìm kiếm không được hiển thị");
    });

    after(async function() {
        await driver.quit();
    });
});