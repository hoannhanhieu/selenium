const { Builder, By, until } = require("selenium-webdriver");
const assert = require("assert");

describe("Test Suite: Tra cứu kết quả tuyển sinh", function () {
    let driver;

    const sampleAccounts = [
        { cccd: "199993000800", dob: "13/10/2003", captcha: "199993000800" },
        { cccd: "079202007112", dob: "30/12/2002", captcha: "111111" },
        { cccd: "079302001978", dob: "11/06/2002", captcha: "111111" },
        { cccd: "79202002222",  dob: "30/12/2002", captcha: "111111" }
    ];

    const baseAccount = sampleAccounts[0];

    const invalidCCCD_5digits = "12345";
    const invalidCCCD_14digits = "12345678901234";
    const invalidDOB = "02/02/2005";
    const invalidCaptcha = "99999";

    const url = "https://test-admission.hcmiu.edu.vn/tra-cuu-ket-qua";
    const locators = {
        cccdInput: By.id("idCard"),
        dobInput: By.id("birthday"),   
        captchaInput: By.id("passcode"),
        submitBtn: By.id("btnSearch"), 
        cccdError: By.id("idCard-error"), 
        dobError: By.id("err_message"),          
        captchaError: By.id("err_message"),
        resultArea: By.id("bg-card-cute-ne")  
    };

    before(async function () {
        driver = await new Builder().forBrowser("chrome").build();
    });

    beforeEach(async function () {
        await driver.get(url);
    });

    async function fillForm(cccd, dob, captcha) {
        await driver.wait(until.elementLocated(locators.cccdInput), 10000);

        const cccdField = await driver.findElement(locators.cccdInput);
        const dobField = await driver.findElement(locators.dobInput);
        const captchaField = await driver.findElement(locators.captchaInput);

        await cccdField.clear();
        await cccdField.sendKeys(cccd);

        await dobField.clear();
        await dobField.sendKeys(dob);

        await captchaField.clear();
        await captchaField.sendKeys(captcha);

        const btn = await driver.findElement(locators.submitBtn);
        await driver.executeScript("arguments[0].click();", btn);
    }

    it("TC1: Nhập đúng chuẩn tất cả các field (Dùng tài khoản mẫu đầu tiên)", async function () {
        await fillForm(baseAccount.cccd, baseAccount.dob, baseAccount.captcha);
        
        try {
            const result = await driver.wait(until.elementLocated(locators.resultArea), 5000);
            await driver.wait(until.elementIsVisible(result), 5000); 
            assert.ok(true, "Hiển thị kết quả tra cứu thành công.");
        } catch (error) {
            assert.fail(`Không hiển thị vùng kết quả tra cứu khi nhập CCCD hợp lệ: ${baseAccount.cccd}`);
        }
    });

    it("TC2: Nhập CCCD gồm có 5 chữ số bất kỳ", async function () {
        await fillForm(invalidCCCD_5digits, baseAccount.dob, baseAccount.captcha);
        
        const errorElement = await driver.wait(until.elementLocated(locators.cccdError), 5000);
        await driver.wait(until.elementIsVisible(errorElement), 5000); 
        const errorText = await errorElement.getText();
        assert.ok(errorText.length > 0, "Hệ thống không hiển thị thông báo lỗi khi nhập CCCD có 5 chữ số.");
    });

    it("TC3: Nhập CCCD gồm có 14 chữ số bất kỳ", async function () {
        await fillForm(invalidCCCD_14digits, baseAccount.dob, baseAccount.captcha);
        
        const errorElement = await driver.wait(until.elementLocated(locators.cccdError), 5000);
        await driver.wait(until.elementIsVisible(errorElement), 5000);
        const errorText = await errorElement.getText();
        assert.ok(errorText.length > 0, "Hệ thống không hiển thị thông báo lỗi khi nhập CCCD có 14 chữ số.");
    });

    it("TC4: Ngày sinh bất kỳ khác với ngày sinh của tài khoản mẫu", async function () {
        await fillForm(baseAccount.cccd, invalidDOB, baseAccount.captcha);
        
        const errorElement = await driver.wait(until.elementLocated(locators.dobError), 5000);
        await driver.wait(until.elementIsVisible(errorElement), 5000);
        const errorText = await errorElement.getText();
        assert.ok(errorText.length > 0, "Hệ thống không hiển thị thông báo lỗi khi nhập sai ngày sinh.");
    });

    it("TC5: Mã xác thực bất kỳ khác với mã xác thực của tài khoản mẫu", async function () {
        await fillForm(baseAccount.cccd, baseAccount.dob, invalidCaptcha);
        
        const errorElement = await driver.wait(until.elementLocated(locators.captchaError), 5000);
        await driver.wait(until.elementIsVisible(errorElement), 5000);
        const errorText = await errorElement.getText();
        assert.ok(errorText.length > 0, "Hệ thống không hiển thị thông báo lỗi khi nhập sai mã xác thực.");
    });

    after(async function () {
        await driver.quit();
    });
});
