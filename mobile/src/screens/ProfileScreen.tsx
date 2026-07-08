import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useAuthStore } from '../store/authStore';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { useHaptics } from '../hooks/useHaptics';
import { useForm } from '../hooks/useForm';

const INDUSTRIES = [
  'Technology', 'Healthcare', 'Clean Energy', 'Finance', 'Education',
  'Manufacturing', 'Retail', 'Food & Beverage', 'Transportation', 'Other',
];

const FUNDING_STAGES = [
  'Pre-seed', 'Seed', 'Series A', 'Series B', 'Series C+', 'Bootstrapped', 'Revenue-generating',
];

const REVENUE_RANGES = [
  '$0 - $100K', '$100K - $500K', '$500K - $1M', '$1M - $5M', '$5M - $10M', '$10M+',
];

const EMPLOYEE_RANGES = [
  '1-5', '6-10', '11-25', '26-50', '51-100', '100+',
];

export default function ProfileScreen({ navigation }: any) {
  const { user, updateProfile, completeOnboarding } = useAuthStore();
  const { tier } = useSubscriptionStore();
  const { success, medium } = useHaptics();
  const [step, setStep] = useState(0);
  const [selectedIndustry, setSelectedIndustry] = useState(user?.industry || '');
  const [selectedStage, setSelectedStage] = useState(user?.fundingStage || '');
  const [selectedRevenue, setSelectedRevenue] = useState(user?.revenue || '');
  const [selectedEmployees, setSelectedEmployees] = useState(user?.employees || '');

  const form = useForm({
    initialValues: {
      name: user?.name || '',
      email: user?.email || '',
      companyName: user?.companyName || '',
      location: '',
    },
    validate: (values) => {
      const errors: any = {};
      if (!values.name.trim()) errors.name = 'Name is required';
      if (!values.email.trim()) errors.email = 'Email is required';
      if (!values.companyName.trim()) errors.companyName = 'Company name is required';
      return errors;
    },
    onSubmit: async (values) => {
      updateProfile({
        ...values,
        industry: selectedIndustry,
        fundingStage: selectedStage,
        revenue: selectedRevenue,
        employees: selectedEmployees,
      });
      success();
      navigation.goBack();
    },
  });

  const steps = [
    {
      title: 'Personal Information',
      description: 'Tell us about yourself',
      content: (
        <View>
          <Input
            label="Full Name"
            value={form.values.name}
            onChangeText={(text: string) => form.setValue('name', text)}
            onBlur={() => form.setTouched('name')}
            error={form.touched.name ? form.errors.name : undefined}
            icon="person"
            placeholder="Enter your full name"
          />
          <Input
            label="Email"
            value={form.values.email}
            onChangeText={(text: string) => form.setValue('email', text)}
            onBlur={() => form.setTouched('email')}
            error={form.touched.email ? form.errors.email : undefined}
            icon="mail"
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Input
            label="Company Name"
            value={form.values.companyName}
            onChangeText={(text: string) => form.setValue('companyName', text)}
            onBlur={() => form.setTouched('companyName')}
            error={form.touched.companyName ? form.errors.companyName : undefined}
            icon="business"
            placeholder="Enter your company name"
          />
          <Input
            label="Location"
            value={form.values.location}
            onChangeText={(text: string) => form.setValue('location', text)}
            icon="location"
            placeholder="City, Country"
          />
        </View>
      ),
    },
    {
      title: 'Industry & Stage',
      description: 'Help us find the right funding',
      content: (
        <View>
          <Text style={styles.stepLabel}>Industry</Text>
          <View style={styles.chipGrid}>
            {INDUSTRIES.map((industry) => (
              <TouchableOpacity
                key={industry}
                style={[
                  styles.chip,
                  selectedIndustry === industry && styles.chipActive,
                ]}
                onPress={() => {
                  medium();
                  setSelectedIndustry(industry);
                }}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedIndustry === industry && styles.chipTextActive,
                  ]}
                >
                  {industry}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.stepLabel}>Funding Stage</Text>
          <View style={styles.chipGrid}>
            {FUNDING_STAGES.map((stage) => (
              <TouchableOpacity
                key={stage}
                style={[
                  styles.chip,
                  selectedStage === stage && styles.chipActive,
                ]}
                onPress={() => {
                  medium();
                  setSelectedStage(stage);
                }}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedStage === stage && styles.chipTextActive,
                  ]}
                >
                  {stage}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ),
    },
    {
      title: 'Business Details',
      description: 'Tell us about your business size',
      content: (
        <View>
          <Text style={styles.stepLabel}>Annual Revenue</Text>
          <View style={styles.chipGrid}>
            {REVENUE_RANGES.map((range) => (
              <TouchableOpacity
                key={range}
                style={[
                  styles.chip,
                  selectedRevenue === range && styles.chipActive,
                ]}
                onPress={() => {
                  medium();
                  setSelectedRevenue(range);
                }}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedRevenue === range && styles.chipTextActive,
                  ]}
                >
                  {range}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.stepLabel}>Number of Employees</Text>
          <View style={styles.chipGrid}>
            {EMPLOYEE_RANGES.map((range) => (
              <TouchableOpacity
                key={range}
                style={[
                  styles.chip,
                  selectedEmployees === range && styles.chipActive,
                ]}
                onPress={() => {
                  medium();
                  setSelectedEmployees(range);
                }}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedEmployees === range && styles.chipTextActive,
                  ]}
                >
                  {range}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ),
    },
  ];

  const currentStep = steps[step];
  const isLastStep = step === steps.length - 1;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#94a3b8" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.spacer} />
      </View>

      {/* Progress */}
      <View style={styles.progressContainer}>
        {steps.map((_, index) => (
          <View
            key={index}
            style={[
              styles.progressDot,
              index <= step && styles.progressDotActive,
            ]}
          />
        ))}
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.stepHeader}>
          <Text style={styles.stepTitle}>{currentStep.title}</Text>
          <Text style={styles.stepDescription}>{currentStep.description}</Text>
        </View>

        {currentStep.content}

        <View style={styles.buttonRow}>
          {step > 0 && (
            <Button
              title="Back"
              variant="outline"
              onPress={() => setStep(step - 1)}
              style={styles.backButtonStyle}
            />
          )}
          <Button
            title={isLastStep ? 'Save Profile' : 'Continue'}
            variant="primary"
            onPress={() => {
              if (isLastStep) {
                form.handleSubmit();
              } else {
                setStep(step + 1);
              }
            }}
            style={styles.continueButton}
            icon={isLastStep ? 'checkmark' : 'arrow-forward'}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f8fafc',
  },
  spacer: {
    width: 40,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#334155',
  },
  progressDotActive: {
    backgroundColor: '#3b82f6',
    width: 24,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  stepHeader: {
    marginBottom: 24,
  },
  stepTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: '#94a3b8',
  },
  stepLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#cbd5e1',
    marginBottom: 12,
    marginTop: 16,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
  },
  chipActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    borderColor: '#3b82f6',
  },
  chipText: {
    fontSize: 13,
    color: '#94a3b8',
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#3b82f6',
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 32,
  },
  backButtonStyle: {
    flex: 1,
  },
  continueButton: {
    flex: 2,
  },
});
