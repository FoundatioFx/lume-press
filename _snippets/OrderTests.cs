public class OrderTests
{
    [Fact]
    public async Task CreatesAnOrder()
    {
        #region create-order
        var client = new OrderClient();
        var order = await client.CreateAsync("Coffee");
        #endregion

        Assert.Equal("Coffee", order.Product);
    }
}
