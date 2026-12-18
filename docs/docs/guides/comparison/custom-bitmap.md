---
description: "Change the captured bitmap before it is compared, for example to add a watermark or diagnostic text."
---
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Customize the captured bitmap

In some instances, it may be useful to modify or customize the captured Bitmap. For example, you may wish to annotate the screenshot with certain diagnostic information, print the name of the test, or add a watermark.

You can leverage the `TestifyConfiguration.captureMethod` configuration function property for this purpose.

To configure a custom capture method, provide a function that conforms to the `CaptureMethod` signature. A `CaptureMethod` returns a [`Bitmap`](https://developer.android.com/reference/android/graphics/Bitmap) from the provided [`Activity`](https://developer.android.com/reference/android/app/Activity) and [`View`](https://developer.android.com/reference/android/view/View).

```kotlin
typealias CaptureMethod = (activity: Activity, targetView: View?) -> Bitmap?
````

:::tip

Testify provides [3 built-in capture methods](capture-method.md) as well as a [Fullscreen capture method extension](/docs/category/fullscreen-capture-method) which may provide the functionality you need without requiring you to write your own.

:::

Within the body of the `CaptureMethod`, you can use any mechanism you'd like to create or modify the `Bitmap`. The only requirement is that you return a valid `Bitmap`. Testify provides a variety of useful helper functions, classes and extension methods that you can use to build your own capture method.

## Intercept the captured bitmap

To observe or change the capture without replacing how it's taken, add a bitmap interceptor. An interceptor receives the captured `Bitmap` and returns the bitmap to record and compare. Return it unchanged to log or inspect it, or return a new bitmap to change it.

```kotlin
typealias BitmapInterceptor = (bitmap: Bitmap) -> Bitmap
```

Add interceptors with `addBitmapInterceptor` in `configure`. They run in the order you add them, each receiving the previous one's result, and they work with any capture method:

```kotlin
@TestifyLayout(R.layout.view_client_details)
@ScreenshotInstrumentation
@Test
fun bitmapInterceptor() {
    rule
        .configure {
            // Observe the capture, and return it unchanged
            addBitmapInterceptor { bitmap ->
                Log.d("Testify", "Captured ${bitmap.width}x${bitmap.height}")
                bitmap
            }
            // Obscure the phone numbers
            addBitmapInterceptor { bitmap ->
                val position = Rect()
                rule.activity.findViewById<View>(R.id.phone).getGlobalVisibleRect(position)
                bitmap.copy(Bitmap.Config.ARGB_8888, true).apply {
                    Canvas(this).drawRect(position, Paint().apply { color = Color.BLACK })
                }
            }
        }
        .assertSame()
}
```

Interceptors also run in record mode, so the recorded baseline matches what later runs compare. They run on the test thread, not the main thread.

## ScreenshotUtility helper functions

- **createBitmapFromActivity**: Capture a `Bitmap` from the given `Activity` and save it to the screenshots directory.
- **deleteBitmap**: Delete the `File` specified by `Destination`.
- **loadBaselineBitmapForComparison**: Load a baseline `Bitmap` from the androidTest assets directory.
- **loadBitmapFromFile**: Decode the file specified by a path into a `Bitmap`.
- **preferredBitmapOptions**: The default, preferred `BitmapFactory.Options` to use when decoding a `Bitmap`.
- **saveBitmapToDestination**: Write the given `Bitmap` to the `Destination` file.

## Example: capture a wordmark

In this example, we add the wordmark _Testify_ and the test name to the bottom of the captured image. We use the ScreenshotUtility function `createBitmapFromDrawingCache()` to capture a `Bitmap` from the provided activity. Then we wrap the `Bitmap` in a [`Canvas`](https://developer.android.com/reference/android/graphics/Canvas) and use the canvas' `drawText` method to render text on the bitmap.

| <img width="200" alt="The captured screenshot: the sample app's empty screen, with the text &lt;&lt;Testify captureMethodExample&gt;&gt; drawn near the bottom." src="https://github.com/ndtp/android-testify/blob/main/Samples/Legacy/src/androidTest/assets/screenshots/37-1080x2220@440dp-en_US/ScreenshotRuleExampleTests_captureMethodExample.png?raw=true"/> |
|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|

<Tabs groupId="rule">
<TabItem value="scenario" label="ScreenshotScenarioRule">

```kotlin
@ScreenshotInstrumentation
@Test
fun captureMethodExample() {
    launchActivity<TestHarnessActivity>().use { scenario ->
        fun customCaptureMethod(activity: Activity, targetView: View?): Bitmap =
            /* Return a Bitmap */
            createBitmapFromDrawingCache(activity, targetView).apply {
                /* Wrap the Bitmap in a Canvas so we can draw on it */
                Canvas(this).apply {
                    /* Add a wordmark to the captured image */
                    val textPaint = Paint().apply {
                        color = Color.BLACK
                        textSize = 50f
                        isAntiAlias = true
                    }
                    this.drawText(
                        "<<Testify ${InstrumentationRegistry.getInstrumentation().testDescription.methodName}>>",
                        50f,
                        2000f,
                        textPaint
                    )
                }
            }

        rule
            .withScenario(scenario)
            .configure {
                captureMethod = ::customCaptureMethod
            }
            .assertSame()
    }
}
```

</TabItem>
<TabItem value="rule" label="ScreenshotRule">

```kotlin
@ScreenshotInstrumentation
@Test
fun captureMethodExample() {
    rule
        .configure {
            captureMethod = { activity, targetView ->
                /* Return a Bitmap */
                createBitmapFromDrawingCache(activity, targetView).apply {
                    /* Wrap the Bitmap in a Canvas so we can draw on it */
                    Canvas(this).apply {
                        /* Add a wordmark to the captured image */
                        val textPaint = Paint().apply {
                            color = Color.BLACK
                            textSize = 50f
                            isAntiAlias = true
                        }
                        this.drawText(
                            "<<Testify ${getInstrumentation().testDescription.methodName}>>",
                            50f,
                            2000f,
                            textPaint
                        )
                    }
                }
            }
        }
        .assertSame()
}
```

</TabItem>
</Tabs>