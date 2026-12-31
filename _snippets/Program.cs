// begin-snippet: imports
using System.Globalization;
// end-snippet

Console.Title = "Greeter";

// begin-snippet: greet
var greeter = new Greeter();
var text = greeter.Greet("world");
Console.WriteLine(text.ToUpper(CultureInfo.InvariantCulture));
// end-snippet
