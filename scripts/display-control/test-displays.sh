#!/bin/bash

echo "Display Identification Test"
echo "============================"
echo ""

m1ddc display list
echo ""

echo "Test 1: Setting Display 1 to 20%"
m1ddc set luminance 20 -d 1
echo "Which physical display is now at 20%? (VX2762U-4K or LS27D60xU)"
read -p "Answer: " display1_name
echo ""

echo "Test 2: Setting Display 1 to 100%, Display 2 to 20%"
m1ddc set luminance 100 -d 1
m1ddc set luminance 20 -d 2
echo "Now Display 1 should be bright, Display 2 should be dim"
echo "Which physical display is now at 20%? (VX2762U-4K or LS27D60xU)"
read -p "Answer: " display2_name
echo ""

echo "Results:"
echo "Display ID 1 = $display1_name"
echo "Display ID 2 = $display2_name"

# Reset both to 100%
m1ddc set luminance 100 -d 1
m1ddc set luminance 100 -d 2
echo ""
echo "Both displays reset to 100%"
