'use client';

// -- React --
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

// -- Component --
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { toastify } from '@/components/ToastNotification';
import { LoadingDialog } from '@/components/loading/LoadingDialog';

// -- Partials --
import { BlockKey, ProductFormSidebar } from './partials/product-form-sidebar';
import { ProductVariantTable } from './partials/ProductVariantTable';
import ProductCharacteristics from './partials/ProductCharacteristics';
import ShippingSection from './partials/ShippingSection';
import ProductDescription from './partials/ProductDescription';
import InfoBasic from './partials/InfoBasic';
import { ProductExtraMeta } from './content-score';

// -- React hook form --
import * as yup from 'yup';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useGetCategories } from '@/hooks/api/queries/useGetCategories';
import { useGetBrands } from '@/hooks/api/queries/useGetBrands';

// -- Icon --
import { Icon } from '@iconify/react';

import { generateSKUsV2 } from '@/helpers/generate-skus';
import { generateSlug } from '@/helpers/generate-slug';
import { keepPreviousData } from '@tanstack/react-query';
import { TSKUs, VariantsType } from '@/types/product';
import { createProductBySeller } from '@/services/product.service';
import { uploadMultipleFiles } from '@/services/media.service';
import { useTranslation } from 'react-i18next';

type RichTextEditorHandle = {
  getContent: () => string;
  setContent: (value: string) => void;
};

const INITIAL_EXTRA_META: ProductExtraMeta = {
  characteristics: {},
  stock: 0,
  weight: '',
  width: '',
  length: '',
  height: '',
  shippingUnit: '',
};

export const CreateProductPage = () => {
  const { t } = useTranslation();
  const router = useRouter();

  const productSchema = useMemo(
    () =>
      yup.object().shape({
        name: yup
          .string()
          .min(3, t('sellercenter.products.create.nameMinLen'))
          .max(255, t('sellercenter.products.create.nameMaxLen'))
          .required(t('sellercenter.products.create.nameRequired')),
        categories: yup
          .array()
          .of(yup.number().integer('ID danh mục phải là số nguyên'))
          .required(t('sellercenter.products.create.categoryRequired')),
        brandId: yup.number().integer('ID thương hiệu phải là số nguyên'),
        images: yup
          .array()
          .required(t('sellercenter.products.create.imagesRequired')),
        variants: yup
          .array()
          .of(
            yup.object().shape({
              value: yup.string().required('Giá trị thuộc tính là bắt buộc'),
              options: yup
                .array()
                .of(yup.string().required('Tùy chọn không được rỗng'))
                .required('Danh sách tùy chọn là bắt buộc'),
            }),
          )
          .required('Danh sách thuộc tính sản phẩm là bắt buộc'),
        skus: yup
          .array()
          .of(
            yup.object().shape({
              skuCode: yup.string().required('Mã SKU là bắt buộc'),
              price: yup.number().required('Giá SKU là bắt buộc'),
              attributes: yup.object().required('Thuộc tính SKU là bắt buộc'),
              quantity: yup
                .number()
                .integer('Số lượng phải là số nguyên')
                .min(0, 'Số lượng không thể âm')
                .required('Số lượng SKU là bắt buộc'),
            }),
          )
          .required('Danh sách SKU sản phẩm là bắt buộc'),
        description: yup.string().required('Mô tả sản phẩm là bắt buộc'),
        basePrice: yup
          .number()
          .required(t('sellercenter.products.create.basePriceRequired')),
        status: yup
          .mixed<'PUBLISHED' | 'DRAFT'>()
          .oneOf(['PUBLISHED', 'DRAFT'], 'Trạng thái không hợp lệ')
          .required('Trạng thái là bắt buộc'),
        slugId: yup.string(),
      }),
    [t],
  );

  const basicRef = useRef<HTMLDivElement>(null);
  const characteristicsRef = useRef<HTMLDivElement>(null);
  const pricingRef = useRef<HTMLDivElement>(null);
  const descriptionRef = useRef<HTMLDivElement>(null);
  const shippingRef = useRef<HTMLDivElement>(null);

  const scrollToBlock = useCallback((key: BlockKey) => {
    const map: Record<BlockKey, HTMLDivElement | null> = {
      basic: basicRef.current,
      characteristics: characteristicsRef.current,
      pricing: pricingRef.current,
      description: descriptionRef.current,
      shipping: shippingRef.current,
    };
    map[key]?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }, []);

  const editorRef = useRef<RichTextEditorHandle>(null);
  const blobUrlsRef = useRef<Set<string>>(new Set());
  const applyPriceRef = useRef<HTMLInputElement>(null);
  const applyQuantityRef = useRef<HTMLInputElement>(null);

  // -- State --
  const [variants, setVariants] = useState<VariantsType>([]);
  const [skus, setSkus] = useState<TSKUs[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [extraMeta, setExtraMeta] =
    useState<ProductExtraMeta>(INITIAL_EXTRA_META);

  const { data: categorys, isLoading } = useGetCategories(
    { page: 1, limit: 10 },
    {
      select: (data) => data.data,
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      placeholderData: keepPreviousData,
    },
  );

  const { data: brandData, isLoading: isLoadingBrand } = useGetBrands(
    { page: 1, limit: 100 },
    {
      select: (data) => data?.data || [],
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      placeholderData: keepPreviousData,
    },
  );

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(productSchema),
    defaultValues: {
      name: '',
      categories: [] as number[],
      brandId: undefined,
      images: [] as any[],
      variants: [] as VariantsType,
      skus: [] as TSKUs[],
      description: '',
      basePrice: 0,
      status: 'DRAFT' as 'PUBLISHED' | 'DRAFT',
      slugId: '',
    },
  });

  // -- Extra metadata handlers (stable callbacks so memoized form sections never re-render) --
  const handleCharacteristicChange = useCallback(
    (index: number, value: string) => {
      setExtraMeta((prev) => ({
        ...prev,
        characteristics: {
          ...prev.characteristics,
          [index]: value,
        },
      }));
    },
    [],
  );

  const handleShippingChange = useCallback(
    (
      field: 'weight' | 'width' | 'length' | 'height' | 'shippingUnit',
      value: string,
    ) => {
      setExtraMeta((prev) => ({
        ...prev,
        [field]: value,
      }));
    },
    [],
  );

  const handleStockChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const nextStock = Number(e.target.value || 0);
      setExtraMeta((prev) =>
        prev.stock === nextStock ? prev : { ...prev, stock: nextStock },
      );
    },
    [],
  );

  // -- onSubmit --
  const onSubmit = async (data: any) => {
    try {
      const currentImages = getValues('images') || [];
      const newFiles = currentImages
        .filter((img: any) => img.file)
        .map((img: any) => img.file);

      let uploadedUrls: string[] = [];
      if (newFiles.length > 0) {
        setIsUploading(true);
        try {
          const uploadResults = await uploadMultipleFiles(newFiles, true);
          uploadedUrls = uploadResults.data.map((res: any) => res.url);
        } catch (error) {
          toastify.error('Images', 'Failed to upload product images');
          return;
        } finally {
          setIsUploading(false);
        }
      }

      let uploadIndex = 0;
      const finalImageUrls = currentImages.map((img: any) => {
        if (img.file) {
          return uploadedUrls[uploadIndex++];
        }
        return img.previewUrl;
      });

      const payload = {
        ...data,
        images: finalImageUrls,
      };

      const res = await createProductBySeller(payload);
      if (res.statusCode === 201) {
        toastify.success('product', 'Create product successfully');
        router.refresh();
      } else {
        toastify.error('product', 'An error occurred, please try again');
      }
    } catch (error) {
      toastify.error('product', 'An error occurred while submitting the form');
    }
  };

  // -- Immutable variant handlers --
  const handleAddVariants = useCallback(() => {
    setVariants((prev) => [...prev, { value: '', options: [''] }]);
  }, []);

  const handleChangeVariantValue = useCallback(
    (index: number, value: string) => {
      setVariants((prev) =>
        prev.map((v, i) => (i === index ? { ...v, value } : v)),
      );
    },
    [],
  );

  const handleOptionChange = useCallback(
    (fieldIndex: number, optionIndex: number, newOption: string) => {
      setVariants((prev) =>
        prev.map((v, i) => {
          if (i !== fieldIndex) return v;
          const nextOptions = v.options.map((opt, j) =>
            j === optionIndex ? newOption : opt,
          );
          return { ...v, options: nextOptions };
        }),
      );
    },
    [],
  );

  const handleAddOption = useCallback((fieldIndex: number) => {
    setVariants((prev) =>
      prev.map((v, i) =>
        i === fieldIndex ? { ...v, options: [...v.options, ''] } : v,
      ),
    );
  }, []);

  const handleRemoveOption = useCallback(
    (fieldIndex: number, optionIndex: number) => {
      setVariants((prev) =>
        prev.map((v, i) =>
          i === fieldIndex
            ? { ...v, options: v.options.filter((_, j) => j !== optionIndex) }
            : v,
        ),
      );
    },
    [],
  );

  const handleRemoveVariant = useCallback((index: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleApplyAllSkus = useCallback(() => {
    const priceVal = applyPriceRef.current?.value;
    const qtyVal = applyQuantityRef.current?.value;
    setSkus((prev) => {
      const newSkus = prev.map((sku) => ({
        ...sku,
        price: priceVal ? Number(priceVal) : sku.price,
        quantity: qtyVal ? Number(qtyVal) : sku.quantity,
      }));
      setValue('skus', newSkus, { shouldValidate: false });
      return newSkus;
    });
  }, [setValue]);

  const handleImageChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (!files || files.length === 0) return;

      const currentImages = getValues('images') || [];
      const remainingSlots = 8 - currentImages.length;
      if (remainingSlots <= 0) {
        toastify.error('Images', 'You can only upload up to 8 images');
        return;
      }

      const fileArray = Array.from(files);
      const filesToSelect = fileArray.slice(0, remainingSlots);
      if (fileArray.length > remainingSlots) {
        toastify.info(
          'Images',
          `Only the first ${remainingSlots} images will be selected (max 8)`,
        );
      }

      const newItems = filesToSelect.map((file) => {
        const previewUrl = URL.createObjectURL(file);
        blobUrlsRef.current.add(previewUrl);
        return { file, previewUrl };
      });

      setValue('images', [...currentImages, ...newItems]);
      event.target.value = '';
    },
    [getValues, setValue],
  );

  const handleDeleteImage = useCallback(
    (index: number) => {
      const currentImages = getValues('images') || [];
      const itemToDelete = currentImages[index];
      if (itemToDelete?.file && itemToDelete?.previewUrl) {
        URL.revokeObjectURL(itemToDelete.previewUrl);
        blobUrlsRef.current.delete(itemToDelete.previewUrl);
      }
      const filterImages = currentImages.filter((_, i) => i !== index);
      setValue('images', filterImages);
    },
    [getValues, setValue],
  );

  // Auto-generate slug when product name changes (subscription does not trigger root re-render)
  useEffect(() => {
    const subscription = watch((value, { name }) => {
      if (name === 'name') {
        setValue('slugId', generateSlug(value.name || ''), {
          shouldValidate: false,
        });
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, setValue]);

  // Revoke any remaining blob URLs only on unmount
  useEffect(() => {
    const urls = blobUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  // Debounced SKU generation when variants change
  useEffect(() => {
    const handler = setTimeout(() => {
      if (variants.length > 0) {
        const filteredVariants = variants
          .map((variant) => {
            if (variant.value === '') return null;
            const newOptions = variant.options.filter(
              (option) => option !== '',
            );
            return { ...variant, options: newOptions };
          })
          .filter((variant): variant is NonNullable<typeof variant> =>
            Boolean(variant),
          );
        const generatedSkus = generateSKUsV2(filteredVariants);
        setSkus(generatedSkus);
        setValue('variants', filteredVariants, { shouldValidate: false });
      } else {
        setSkus((prev) => (prev.length > 0 ? [] : prev));
        setValue('variants', [], { shouldValidate: false });
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [variants, setValue]);

  useEffect(() => {
    setValue('skus', skus, { shouldValidate: false });
  }, [skus, setValue]);

  return (
    <div className="w-full">
      {(isLoading || isLoadingBrand || isUploading) && (
        <LoadingDialog isLoading />
      )}
      <div className="flex flex-col lg:flex-row justify-between gap-4">
        <form
          className="w-full lg:w-3/4 flex flex-col gap-y-4"
          onSubmit={handleSubmit(onSubmit)}
        >
          <InfoBasic
            blockRefBasic={basicRef}
            brandData={brandData}
            categorys={categorys}
            control={control}
            errors={errors}
            handleDeleteImage={handleDeleteImage}
            handleImageChange={handleImageChange}
            isUploading={isUploading}
          />

          <ProductCharacteristics
            blockRefCharacteristics={characteristicsRef}
            onCharacteristicChange={handleCharacteristicChange}
          />

          <div
            ref={pricingRef}
            className="bg-white p-4 h-auto rounded-lg flex flex-col gap-y-4"
          >
            <div className="text-lg font-semibold">
              {t('sellercenter.products.create.pricingAndStock')}
            </div>

            <div className="grid gap-3">
              <label className="text-sm font-medium">
                <span className="text-destructive">*</span>{' '}
                {t('sellercenter.products.create.basePrice')}
              </label>
              <Controller
                name="basePrice"
                control={control}
                render={({ field }) => (
                  <InputGroup className="max-w-3xs">
                    <Input
                      {...field}
                      max={120000000}
                      min={0}
                      id="basePrice"
                      type="number"
                      placeholder="Nhập vào"
                      className="flex-1 rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
                    />
                    <InputGroupAddon>đ</InputGroupAddon>
                  </InputGroup>
                )}
              />
              {errors.basePrice && (
                <p className="text-red-500 text-sm">
                  {errors.basePrice.message}
                </p>
              )}
            </div>

            <div className="grid gap-3">
              <label className="text-sm font-medium">
                {t('sellercenter.products.create.stock')}
              </label>
              <Input
                max={9999}
                min={0}
                defaultValue={0}
                id="quantity"
                type="number"
                placeholder="Nhập vào"
                onChange={handleStockChange}
                className="max-w-3xs"
              />
            </div>

            <div className="flex flex-col gap-y-4">
              {variants.map((variant, indexVariant) => (
                <div
                  className="bg-[#e6f7ff] outline-1 px-2 py-4 flex flex-col gap-y-5 rounded-sm relative"
                  key={indexVariant}
                >
                  <div className="flex items-center gap-x-2">
                    <label className="text-sm font-medium max-w-14">
                      {t('sellercenter.products.create.variantType')}{' '}
                      {indexVariant + 1}
                    </label>
                    <Input
                      value={variant.value}
                      minLength={1}
                      type="text"
                      className="max-w-80"
                      onChange={(e) =>
                        handleChangeVariantValue(indexVariant, e.target.value)
                      }
                    />
                    <Button
                      type="button"
                      className="text-red-500 hover:text-red-500 absolute top-2 right-2 cursor-pointer bg-transparent"
                      variant={'outline'}
                      onClick={() => handleRemoveVariant(indexVariant)}
                    >
                      <Icon
                        icon={'material-symbols:close'}
                        width={18}
                        height={18}
                      />
                    </Button>
                  </div>
                  {variant.options.map((option, indexOption) => (
                    <div
                      className="flex items-center gap-x-2 "
                      key={`${indexVariant}-${indexOption}`}
                    >
                      <label className="text-sm font-medium max-w-14">
                        {t('sellercenter.products.create.variantOption')}
                      </label>
                      <Input
                        value={option}
                        minLength={1}
                        type="text"
                        className="max-w-80"
                        onChange={(e) => {
                          if (!option) {
                            handleAddOption(indexVariant);
                          }
                          handleOptionChange(
                            indexVariant,
                            indexOption,
                            e.target.value,
                          );
                        }}
                      />
                      {(indexOption === 0 ||
                        indexOption !== variant.options.length - 1) && (
                        <Button
                          type="button"
                          className={`p-0 ${
                            indexOption === 0
                              ? 'cursor-not-allowed !pointer-events-auto'
                              : 'cursor-pointer'
                          }`}
                          disabled={indexOption === 0}
                          variant="outline"
                          onClick={() =>
                            handleRemoveOption(indexVariant, indexOption)
                          }
                        >
                          <Icon
                            icon="material-symbols:delete-outline"
                            width={24}
                            height={24}
                            className="text-red-500"
                          />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            {variants.length < 2 && (
              <button
                type="button"
                className="rounded-sm border border-dashed border-gray-300 bg-white px-1.5 py-1 text-sm text-gray-500 hover:border-blue-400 hover:text-blue-500 w-fit"
                onClick={handleAddVariants}
              >
                + {t('sellercenter.products.create.addVariant')}
              </button>
            )}
            {errors.variants && (
              <p className="text-red-500 text-sm">{errors.variants.message}</p>
            )}

            {skus.length > 0 && (
              <>
                <div className="font-semibold">
                  {t('sellercenter.products.create.variantList')}
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <div className="flex gap-2">
                    <InputGroup>
                      <InputGroupInput
                        ref={applyPriceRef}
                        type="number"
                        placeholder={t('sellercenter.products.create.price')}
                      />
                      <InputGroupAddon>đ</InputGroupAddon>
                    </InputGroup>
                    <Input
                      ref={applyQuantityRef}
                      type="number"
                      placeholder={t('sellercenter.products.create.stock')}
                    />
                  </div>
                  <Button
                    type="button"
                    className="cursor-pointer"
                    onClick={handleApplyAllSkus}
                  >
                    {t('sellercenter.products.create.applyToAll')}
                  </Button>
                </div>
                <ProductVariantTable setSkus={setSkus} skusData={skus} />
              </>
            )}
            {errors.skus && (
              <p className="text-red-500 text-sm">{errors.skus.message}</p>
            )}
          </div>

          <ProductDescription
            blockRefDescription={descriptionRef}
            control={control as any}
            errors={errors}
            editorRef={editorRef}
          />

          <ShippingSection
            blockRefShipping={shippingRef}
            errors={errors}
            onShippingChange={handleShippingChange}
          />

          <div className="sticky bottom-0 shadow-[0_3px_10px_rgb(0,0,0,0.2)] bg-white flex justify-end gap-4 p-4 z-50">
            <Button
              variant={'outline'}
              type="submit"
              onClick={() => setValue('status', 'DRAFT')}
              className="cursor-pointer"
            >
              {t('sellercenter.products.create.saveDraft')}
            </Button>
            <Button
              type="submit"
              onClick={() => {
                setValue('status', 'PUBLISHED');
              }}
              className="cursor-pointer"
            >
              {t('sellercenter.products.create.publish')}
            </Button>
          </div>
        </form>

        <div className="w-full lg:w-1/4 relative">
          <div className="sticky top-4">
            <ProductFormSidebar
              control={control}
              scrollToBlock={scrollToBlock}
              brandData={brandData}
              categorys={categorys}
              extraMeta={extraMeta}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateProductPage;
